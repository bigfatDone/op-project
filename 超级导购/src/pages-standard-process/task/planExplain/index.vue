<template>
  <view class="container">
    <view>
      <!-- 批量办理服务单 -->
      <OrderTaskSelector
        v-if="operationType !== 'detail'"
        ref="multipleHandleOrderRef"
        v-model="checkedServiceOrder"
        :serviceId="serviceId"
        :orderId="orderId"
        :standardTaskCode="standardTaskCode"
        @change="changeOrder"
      />
    </view>

    <AddSpace ref="AddSpaceRef" :disabled="disabled" :orderSimpleInfo="orderSimpleInfo" />

    <!-- 需求变更按钮 -->
    <AlterationBtn
      :serviceId="serviceId"
      :orderId="orderId"
      :taskName="query.title"
      :source="standardTaskCode"
      :brand="query.brand"
      :category="query.category"
    ></AlterationBtn>

    <view class="footer-button op-p-b-20 op-flex op-bg-fff" v-if="operationType !== 'detail'">
      <view class="op-flex-1 op-p-30">
        <u-button type="primary" shape="circle" @click="collectMoney">收款</u-button>
      </view>
      <view class="op-flex-1 op-p-30">
        <u-button type="primary" shape="circle" @click="taskHandle('save')">保存任务</u-button>
      </view>
      <view class="op-flex-1 op-p-30">
        <u-button type="primary" shape="circle" @click="taskHandle('submit')">任务完成</u-button>
      </view>
    </view>
  </view>
</template>

<script>
import SpacePopup from '@/pages-standard-process/task/components/space-popup.vue'
import AddSpace from '@/pages-standard-process/task/planExplain/components/addSpace'
import OrderTaskSelector from '@/pages-standard-process/task/components/orderTaskSelector.vue'
import AlterationBtn from '@/pages-standard-process/customer-detail/components/AlterationBtn.vue'
import { deepClone, asyncdDelay } from '@/utils/tools'
import { objectToQuery } from '@/utils/tools'
import { mapGetters } from 'vuex'
import { getQrCodeContent, isObject, waitForUserInfo } from '@/utils/tools.js'
import env from '@/utils/env'
export default {
  components: { SpacePopup, OrderTaskSelector, AlterationBtn, AddSpace },
  data() {
    return {
      query: {},
      operationType: '', // detail查看 edit办理
      orderId: null,
      taskId: null,
      serviceId: null,
      standardTaskCode: null,
      taskInfo: null,
      timer: null,
      checkedServiceOrder: [],
      spaceAttachments: [],
      disabled: false,
      spaceParams: {
        id: '',
        parentSpaceType: '',
        parentSpaceName: '',
        spaceName: '',
        spaceType: '',
        standardNodeCode: '',
        standardTaskCode: '',
        remarkExplain: '',
        content: '',
        picAttachments: [],
        voiceAttachmentsExplain: [],
        showMore: true
      },
      taskParamsData: {},
      spaceList: [],
      checkedOrderList: [], // 服务单列表
      checkedOrder: {
        orderId: '',
        brand: '',
        brandName: '',
        category: '',
        categoryName: '',
        standardTaskCode: '',
        standardNodeCode: ''
      },
      orderSimpleInfo: {}
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    async init() {
      await this.getOrderSimpleInfo()
      await this.getDetail(this.orderId)
    },
    moreFn(index) {
      this.spaceAttachments[index].showMore = !this.spaceAttachments[index].showMore
    },
    deleteSpace(index) {
      this.spaceAttachments.splice(index, 1)
    },
    addSpace() {
      this.$refs.spacePopupRef.open()
    },
    handleConfirm(list) {
      list.forEach((item) => {
        const params = deepClone(this.spaceParams)
        params.parentSpaceName = item.spaceName
        params.parentSpaceType = item.spaceType
        params.spaceName = item.twoSpaceName
        params.spaceType = item.twoSpaceType
        params.standardNodeCode = this.query?.standardNodeCode || ''
        params.standardTaskCode = this.query?.standardTaskCode || ''
        this.spaceAttachments.push(params)
      })
    },
    async taskHandle(type) {
      if (type === 'submit' && !this.spaceList.length) {
        return this.$Toast('请先添加空间')
      }
      let businessDataList = []
      this.spaceList.forEach((item) => {
        const { businessData } = this.handelParams(type, item.orderId, item.taskId)
        businessDataList.push({ ...businessData })
      })
      console.log('businessDataList===', businessDataList)

      this.$refs.multipleHandleOrderRef.handleMultiTask({
        dealStatus: type,
        businessDataList,
        attachmentsPathList: [],
        successTips: '操作成功',
        errorTips: '操作失败',
        callback: (status) => {
          if (status) {
            if (type === 'save') {
              this.getDetail(this.orderId)
            } else if (type === 'submit') {
              this.$back()
            }
          }
        }
      })
    },
    handelParams(type, orderId, taskId) {
      const taskParams = {
        id: taskId,
        businessId: orderId,
        businessData: {
          orderId: orderId,
          operationType: type,
          taskCode: 't_fanganjiangjie'
        }
      }

      let spaceAttachments = []
      const spaceList = (this.$refs.AddSpaceRef.spaceList || []).filter((item) => item.orderId === orderId)
      spaceList.forEach((x) => {
        x.spaceList.forEach((y) => {
          spaceAttachments.push({
            ...y,
            haveChange: y.id && (y.remarkExplain !== '' || y.voiceAttachmentsExplain.length !== 0)
          })
        })
      })
      taskParams.businessData.spaceAttachments = JSON.parse(JSON.stringify(spaceAttachments))
      taskParams.businessData.businessId = orderId
      return taskParams
    },
    collectMoney() {
      const params = {
        isNeedAuth: 'no',
        serviceId: this.serviceId,
        customerId: this.taskInfo?.customerId,
        serviceType: this.query?.serviceType,
        scope: this.query?.serviceType,
        isIndex: 'yes',
        ifReturn: 'no'
      }
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${env.aiUrl}/finance/#/pages/finance/refund?${objectToQuery(params)}`),
          title: '款项管理',
          opCollectId: `sale-tool-page-h5-shoukuan`
        }
      })
    },
    // 获取服务单详情
    async getOrderSimpleInfo() {
      const { status, data } = await this.$http('customer/orderSimpleInfo', {
        orderId: this.orderId,
        telEncrypt: true
      })
      if (!status) {
        return
      }
      this.orderSimpleInfo = data
      if (!this.spaceList.length || !this.spaceList.find((item) => item.orderId === this.orderId)) {
        this.checkedOrder = deepClone(this.orderSimpleInfo)
        this.spaceList.push({ ...this.checkedOrder, orderId: this.orderId, taskId: this.taskId, spaceList: [] })
      }
    },
    async getDetail(orderId) {
      this.spaceAttachments = []
      if (!orderId) {
        return
      }
      const { status, data } = await this.$http('standardProcess/getDesignSchemes', {
        orderId: orderId
      })
      if (!status || !data.length) {
        return
      }
      const spaceAttachments = (data?.[0]?.spaceAttachments || []).filter(
        ({ standardTaskCode }) => standardTaskCode === 't_fanganchugao' || standardTaskCode === 't_fanganjiangjie'
      )
      this.setSpaceData(spaceAttachments, orderId)
    },
    async setSpaceData(data = [], orderId) {
      const spaceList = data.reduce((cur, next) => {
        cur.push({
          ...next,
          orderId: orderId
        })
        return cur
      }, [])

      this.spaceList.forEach((item) => {
        if (item.orderId === orderId) {
          item.spaceList = spaceList
          return
        }
      })
      console.log('setSpaceData-this.spaceList=', this.spaceList)
      await asyncdDelay(300)
      this.$refs.AddSpaceRef.initData(this.spaceList)
    },
    async getQrCodeQueryParams(query) {
      if (!query?.scene) {
        return
      }
      const sceneData = await getQrCodeContent(query.scene)
      if (isObject(sceneData)) {
        Object.entries(sceneData).forEach(([key, value]) => {
          query[key] = value
        })
      }
    },
    // 获取任务详情
    async getTaskDetail() {
      const { status, data, message } = await this.$http('todoTask/instanceTaskDetail', {
        taskId: this.taskId
      })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.taskDetail = data
    },
    async checkUserPermission(query) {
      await waitForUserInfo()
      this.taskId = query?.taskId
      await this.getTaskDetail()
      const assigneeIdList = this.taskDetail?.assigneeList.map((x) => x.assigneeId)
      let message = ''
      let isPermission = true
      /* 商场内人员：责任人可查看办理，其他人只能查看 */
      // if (this.userInfo?.orgId !== this.taskDetail?.orgId) {
      //   message = '非商场人员，暂无查看权限'
      //   isPermission = false
      // }
      if (!assigneeIdList.includes(this.userInfo?.id) && query.operateType !== 'detail') {
        message = '您不是该任务的责任人或参与人，暂无操作权限'
        isPermission = false
      }
      if (!isPermission) {
        this.$Toast(message)
      }
      return isPermission
    },
    /* 选择服务单回显 */
    async changeOrder(data) {
      if (!data?.checkedItem) {
        return
      }
      if (!this.spaceList.length || !this.spaceList.find((item) => item.orderId === data.checkedItem?.orderId)) {
        this.spaceList.push({ ...data.checkedItem, taskId: data.checkedItem?.id, spaceList: [] })
        await this.getDetail(data.checkedItem?.orderId)
      }
      if (!data?.checked) {
        this.spaceList = this.spaceList.length && this.spaceList.filter((item) => item.orderId != data.checkedItem?.orderId)
        this.$refs.AddSpaceRef.initData(this.spaceList)
      }
      console.log('changeOrder--this.spaceList==', data, this.spaceList)
    }
  },
  async onLoad(query) {
    await this.getQrCodeQueryParams(query)
    this.query = query
    this.operationType = query?.operateType
    this.orderId = query?.orderId
    this.taskId = query?.taskId
    this.serviceId = query?.serviceId
    this.standardTaskCode = query?.standardTaskCode
    this.disabled = query?.operateType === 'detail'
    const isPermission = await this.checkUserPermission(query)
    if (!isPermission) {
      // 强制跳转首页
      setTimeout(() => {
        this.$jumpTo({ name: 'home', type: 'reLaunch' })
      }, 3000)
      return
    }
    if (query?.title) {
      uni.setNavigationBarTitle({
        title: query.title
      })
    }

    this.init()

    if (this.operationType !== 'detail') {
      // 定时器每2min自动保存
      this.timer = setInterval(() => {
        this.taskHandle('save')
      }, 1000 * 60 * 2)
    }

    uni.$on('TASK_PLAN_EXPLAIN', this.instanceTaskDeal)
  },
  onUnload() {
    uni.$off('TASK_PLAN_EXPLAIN')

    clearInterval(this.timer)
  }
}
</script>
<style lang="scss" scoped>
.container {
  padding-bottom: 140rpx;
}
.add-button {
  width: 144rpx;
  height: 60rpx;
  line-height: 60rpx;
  font-family: PingFangSC-Regular;
  font-weight: 400;
  font-size: 24rpx;
  color: #ffffff;
  border-radius: 30rpx;
  background-color: #4378ff;
}
.form {
  padding: 12px 12px 0;
  border-radius: 16rpx;
  &-title {
    font-family: PingFangSC-SNaNpxibold;
    font-weight: 600;
    font-size: 34rpx;
    color: #333333;
  }
  &-collapse {
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
    color: #999999;
    letter-spacing: 0;
  }
  .file-tips {
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
    color: #999999;
    letter-spacing: 0;
  }
}
.footer-button {
  width: 100%;
  position: fixed;
  z-index: 9;
  left: 0;
  bottom: 0;
}
</style>
