<template>
  <view class="pages-toto-task__cantract op-p-b-lg">
    <OrderTaskSelector
      ref="OrderTaskSelector"
      v-model="checkedServiceOrder"
      :serviceId="serviceId"
      :orderId="orderId"
      :standardTaskCode="standardTaskCode"
      @change="changeOrder"
    />
    <AddSpace
      ref="AddSpaceRef"
      :dictionary="dictionary"
      :orderSimpleInfo="orderSimpleInfo"
      :maxCount="30"
      :hasCaxa="false"
      :disabled="disabled"
    />
    <!-- <sl-collapse title="客户签字验收表" toggler required>
      <template #content>
        <view style="padding: 24rpx">
          <sl-upload v-model="params.customerSignAttachments" :maxCount="1" :disabled="disabled"></sl-upload>
          <view class="info">只支持上传1个图片</view>
        </view>
      </template>
    </sl-collapse> -->
    <sl-collapse title="备注" toggler>
      <template #content>
        <view class="space-cell">
          <view class="title">备注:</view>
          <view class="content">
            <u-textarea v-model="params.remarkFinal" placeholder="输入空间备注/客户要求" :disabled="disabled"></u-textarea>
          </view>
        </view>
        <sl-cell title="语音备注" titleColor="#787d85" titleSize="28rpx" titleWidth="140rpx" padding="24rpx" :border="false">
          <sl-recorder v-model="params.voiceAttachmentsFinal" :multiple="true" text-color="#4378ff" :disabled="disabled"></sl-recorder>
        </sl-cell>
      </template>
    </sl-collapse>
    <sl-collapse v-if="returnRecord.length" title="历史记录">
      <view slot="content">
        <view v-for="record in returnRecord" :key="record.id" class="return-record">
          <sl-cell title="状态" :content="record.statusText" :border="false" />
          <sl-cell title="操作人" :content="record.assigneeName" :border="false" />
          <sl-cell title="操作时间" :content="formatDate(record.createDt, 'yyyy-MM-dd HH:mm:ss')" :border="false" />
          <sl-cell title="备注" :content="record.dealRemark" :border="false" />
        </view>
      </view>
    </sl-collapse>
    <view class="pages-toto-task__foot op-flex-xy-center op-flex-between op-p-lg" v-if="!loading && !disabled">
      <view class="op-flex-1 op-m-r-20">
        <u-button type="primary" text="保存任务" size="small" @click="instanceTaskSave"></u-button>
      </view>
      <view class="op-flex-1">
        <u-button type="primary" text="任务完成" size="small" @click="submitTask"></u-button>
      </view>
    </view>

    <AlterationBtn
      :serviceId="serviceId"
      :orderId="orderId"
      :taskName="title"
      :source="standardTaskCode"
      :brand="brand"
      :category="category"
    ></AlterationBtn>
  </view>
</template>

<script>
const taskAssignedFn = 'TO_DO_TASK_ASSIGNED_DESIGN_DRAWING'
import { mapActions, mapGetters } from 'vuex'
import { getQrCodeContent, isObject, waitForUserInfo, deepClone, formatDate } from '@/utils/tools.js'
// import ServiceOrderInfo from '@/pages-todo-task/components/service-order-info.vue'
// import TaskAttr from '@/pages-standard-process/task/components/task-attr.vue'
import AddSpace from '@/pages-standard-process/task/planFirstDraft/components/addSpace'
// import ReturnRecord from '@/pages-standard-process/task/planFirstDraft/components/returnRecord'
// import OrderTaskSelector from '@/pages-standard-process/task/components/orderTaskSelector'
// import space from '@/pages-standard-process/task/planFirstDraft/static/space'
import AlterationBtn from '@/pages-standard-process/customer-detail/components/AlterationBtn.vue'
import OrderTaskSelector from '@/pages-standard-process/task/components/orderTaskSelector'

// const spaceConfigMap = space.reduce((prev, current) => {
//   return { ...prev, [current.spaceType]: current }
// }, {})

export default {
  components: { AddSpace, AlterationBtn, OrderTaskSelector },
  data() {
    this.autoSaveTimeId = null
    return {
      loading: true,
      serviceId: '',
      // 任务ID
      taskId: null,
      // 服务单ID
      orderId: null,
      // 任务节点
      standardNodeCode: null,
      // 任务类型
      standardTaskCode: null,
      // 任务详情
      taskDetail: null,
      // 服务单详情
      orderSimpleInfo: null,
      params: {
        customerSignAttachments: [],
        voiceAttachmentsFinal: [],
        remarkFinal: ''
      },
      timePickerShow: false,
      dictionary: {
        spaceType: [], // 空间类型
        spaceTypeObj: [], // 空间类型对象
        houseEvice: [], // 家用大型设备
        houseSpaceDirection: [], // 房子朝向
        houseDecorationProgress: [], // 施工进度
        standardTaks: [] // 任务类型
      }, // 字典数据
      checkedServiceOrder: [],
      disabled: false,
      operateType: '',
      title: '',
      brand: '',
      category: '',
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
      returnRecord: []
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 客户信息
    customerInfo() {
      const customerInfo = this.orderSimpleInfo?.customerInfo || {}
      return customerInfo
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    async init() {
      this.loading = true
      await this.getMtdsDics()
      await this.getOrderSimpleInfo()
      await this.getOrderDetail(this.orderId)
      // await this.getOrderMeasureInfo()
      this.loading = false
    },
    // 获取服务单详情
    async getOrderSimpleInfo() {
      if (!this.orderId) {
        return
      }
      try {
        const { status, data, message } = await this.$http('customer/orderSimpleInfo', {
          orderId: this.orderId,
          telEncrypt: true
        })
        if (!status) {
          this.$Toast(message || '服务单详情加载失败')
          return
        }
        this.orderSimpleInfo = data
        if (!this.spaceList.length || !this.spaceList.find((item) => item.orderId === this.orderId)) {
          this.checkedOrder = deepClone(this.orderSimpleInfo)
          this.spaceList.push({ ...this.checkedOrder, orderId: this.orderId, taskId: this.taskId, spaceList: [] })
        }
      } catch (error) {
        console.error('获取服务单详情', error)
      }
    },
    // 获取设计详情
    async getOrderDetail(orderId) {
      const { status, data, message } = await this.$http('standardProcess/getDesignSchemes', {
        orderId: orderId
      })
      if (!status) {
        this.$Toast(message || '方案加载失败')
        return
      }
      if (data && data.length) {
        const params = Array.isArray(data) ? data[0] : data
        Object.keys(this.params).forEach((key) => {
          this.params[key] = params[key]
        })
        this.setSpaceData(params.spaceAttachments || [], orderId)
      } else {
        this.$refs.AddSpaceRef.initData(this.spaceList)
      }
    },
    handelParams(orderId, taskId) {
      const taskParams = {
        id: taskId,
        businessId: orderId,
        businessData: Object.assign({}, this.params)
      }

      const spaceAttachments = []
      const spaceList = (this.$refs.AddSpaceRef.spaceList || []).filter((item) => item.orderId === orderId)
      spaceList.forEach((x) => {
        x.spaceList.forEach((y) => {
          const currentPictureAttachments = JSON.stringify(y.pictureAttachments.map(({ ossKey }) => ossKey))
          spaceAttachments.push({
            ...y,
            pictureAttachmentsFinal: y.pictureAttachments.slice(),
            haveChange: y.initialPictureAttachments !== currentPictureAttachments
          })
        })
      })
      taskParams.businessData.spaceAttachments = JSON.parse(JSON.stringify(spaceAttachments))
      taskParams.businessData.businessId = orderId

      return taskParams
    },
    checkSpace(space) {
      if (!space.length) {
        this.$Toast('每个服务单都必须有至少1个空间数据')
        return false
      }
      const checkEmptyImage = space.every((item) => {
        return item.pictureAttachmentsFinal.length
      })
      if (!checkEmptyImage) {
        this.$Toast('每个空间都必须有至少1个图片数据')
        return false
      }

      // const checkImageMinCount = space.every((item) => {
      //   const { min, tips } = spaceConfigMap[item.spaceType] || { tips: '上传图片至少2张：空间效果x1+产品正视效果x1', min: 2 }
      //   if (item.pictureAttachments.length < min) {
      //     this.$Toast(`${item.spaceName}：${tips}`)
      //     return false
      //   }
      //   return true
      // })
      // if (!checkImageMinCount) {
      //   return false
      // }

      const spaceNameList = space.map(({ spaceName, orderId }) => {
        return spaceName + orderId
      })
      const checkRepelyName = spaceNameList.length === new Set(spaceNameList).size
      if (!checkRepelyName) {
        this.$Toast('空间名称不允许重复')
        return false
      }

      /* const checkCustomerSign = this.params.customerSignAttachments.length
      if (!checkCustomerSign) {
        this.$Toast('请上传客户签字验收表')
        return false
      } */

      return true
    },
    // 保存任务
    async instanceTaskSave() {
      if (!this.spaceList) {
        return
      }
      const businessDataList = []
      this.spaceList.forEach((item) => {
        const { businessData } = this.handelParams(item.orderId, item.taskId)
        businessDataList.push({ ...businessData })
      })
      console.log('businessDataList=', businessDataList)

      this.$refs.OrderTaskSelector.handleMultiTask({
        dealStatus: 'save',
        businessDataList,
        attachmentsPathList: [
          // 'customerSignAttachments',
          // 'voiceAttachmentsFinal',
          // 'spaceAttachments[].contractConfirmAttachments',
          // 'spaceAttachments[].handDrawingAttachments',
          // 'spaceAttachments[].pictureAttachments',
          // 'spaceAttachments[].pictureAttachmentsDetermination',
          // 'spaceAttachments[].pictureAttachmentsFinal',
          // 'spaceAttachments[].voiceAttachments',
          // 'spaceAttachments[].voiceAttachmentsExplain'
        ],
        successTips: '任务保存成功',
        errorTips: '保存失败'
      })
      setTimeout(async () => {
        await this.getOrderDetail(this.orderId)
      }, 500)
    },
    // 提交任务
    async submitTask() {
      if (!this.spaceList) {
        return
      }
      const businessDataList = []
      this.spaceList.forEach((item) => {
        const { businessData } = this.handelParams(item.orderId, item.taskId)
        if (!this.checkSpace(businessData.spaceAttachments)) {
          return
        }
        businessDataList.push({ ...businessData })
      })

      this.$refs.OrderTaskSelector.handleMultiTask({
        dealStatus: 'submit',
        businessDataList,
        attachmentsPathList: [
          // 'customerSignAttachments',
          // 'voiceAttachmentsFinal',
          // 'spaceAttachments[].contractConfirmAttachments',
          // 'spaceAttachments[].handDrawingAttachments',
          // 'spaceAttachments[].pictureAttachments',
          // 'spaceAttachments[].pictureAttachmentsDetermination',
          // 'spaceAttachments[].pictureAttachmentsFinal',
          // 'spaceAttachments[].voiceAttachments',
          // 'spaceAttachments[].voiceAttachmentsExplain'
        ],
        successTips: '任务提交成功',
        errorTips: '任务提交失败',
        callback: (status) => {
          if (!status) {
            return
          }
          uni.$emit('CONTRACT_LIST_REFRESH')
          setTimeout(() => {
            this.$back()
          }, 1500)
        }
      })
    },
    setSpaceData(data = [], orderId) {
      const spaceList = data.reduce((cur, next) => {
        const isOtherPlanTaskSpace = next.standardNodeCode !== this.standardNodeCode || next.standardTaskCode !== this.standardTaskCode
        const pictureAttachments = this.handleFile(next.pictureAttachmentsFinal.map(({ id, ...attach }) => attach))
        cur.push({
          ...next,
          // id: '',
          orderId: orderId,
          pictureAttachments,
          initialPictureAttachments: JSON.stringify(pictureAttachments.map(({ ossKey }) => ossKey)),
          hideDelete: isOtherPlanTaskSpace
        })
        return cur
      }, [])
      this.spaceList.forEach((item) => {
        if (item.orderId === orderId) {
          item.spaceList = spaceList
          return
        }
      })
      this.$refs.AddSpaceRef.initData(this.spaceList)
    },
    // 处理附件
    handleFile(files = []) {
      return files.reduce((cur, next) => {
        const { url, name, size, suffix, type, ossKey, id, businessId, businessType, sysPlatform } = next
        cur.push({
          id,
          businessId,
          businessType,
          sysPlatform,
          path: url,
          url: url || ossKey,
          name,
          size,
          suffix,
          type,
          ossKey
        })
        return cur
      }, [])
    },
    // 获取相关字典值
    async getMtdsDics() {
      const dictTypeList = [
        'ROOT_MTDS_space_type_design',
        'ROOT_MTDS_house_evice',
        'ROOT_MTDS_house_space_direction',
        'ROOT_MTDS_house_decoration_progress',
        'ROOT_MTDS_standard_taks_code'
      ]
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      this.dictionary.spaceType = resData['ROOT_MTDS_space_type_design']
      this.dictionary.spaceTypeObj = this.dictionary.spaceType.reduce((ele, item) => {
        ele[item.value] = item.label
        return ele
      }, {})
      this.dictionary.houseEvice = resData['ROOT_MTDS_house_evice']
      this.dictionary.houseSpaceDirection = resData['ROOT_MTDS_house_space_direction']
      this.dictionary.houseDecorationProgress = resData['ROOT_MTDS_house_decoration_progress']
      this.dictionary.standardTaks = resData['ROOT_MTDS_standard_taks_code']
      this.dictionary.standardTaksObj = this.dictionary.standardTaks.reduce((ele, item) => {
        ele[item.value] = item.label
        return ele
      }, {})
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
    // 获取回退列表数据
    async getHistoryData() {
      if (this.orderId === '') {
        return
      }
      const params = {
        type: 'orderTask',
        status: 'return',
        orderId: this.orderId,
        standardTaskCode: 't_hetongqianding'
      }
      const { status, data, message } = await this.$http('todoTask/getTaskList', params, {
        loading: '请求数据中'
      })
      if (!status) {
        uni.showToast({ title: message || '数据获取失败', icon: 'none' })
        return
      }
      if (status) {
        this.returnRecord = data.records
      }
    },
    async checkUserPermission(query) {
      await waitForUserInfo()
      await this.getTaskDetail()
      this.getHistoryData()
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
        await this.getOrderDetail(data.checkedItem?.orderId)
      }
      if (!data?.checked) {
        this.spaceList = this.spaceList.length && this.spaceList.filter((item) => item.orderId !== data.checkedItem?.orderId)
        this.$refs.AddSpaceRef.initData(this.spaceList)
      }
      console.log('changeOrder-this.spaceList=', data, this.spaceList)
    }
  },
  async onLoad(query) {
    await this.getQrCodeQueryParams(query)
    console.log('query=======', query)
    this.taskId = query?.taskId
    this.orderId = query?.orderId
    this.standardNodeCode = query?.standardNodeCode
    this.standardTaskCode = query?.standardTaskCode
    this.serviceId = query?.serviceId
    this.disabled = query?.operateType === 'detail'
    this.operateType = query?.operateType
    this.brand = query?.brand
    this.category = query?.category
    this.title = query?.title
    if (query?.title) {
      uni.setNavigationBarTitle({
        title: query.title
      })
    }
    const isPermission = await this.checkUserPermission(query)
    if (!isPermission) {
      // 强制跳转首页
      setTimeout(() => {
        this.$jumpTo({ name: 'home', type: 'reLaunch' })
      }, 3000)
      return
    }

    this.init()
    // 下一步任务确认
    uni.$on(taskAssignedFn, this.instanceTaskDeal)

    this.autoSaveTimeId = setInterval(() => {
      if (this.disabled) {
        return
      }
      this.instanceTaskSave()
    }, 2 * 60 * 1000)
  },
  onUnload() {
    uni.$off(taskAssignedFn)
    clearInterval(this.autoSaveTimeId)
  }
}
</script>
<style lang="scss" scoped>
.pages-toto-task {
  &__cantract {
    padding-bottom: 150rpx;
    /deep/ .u-modal__content {
      padding: 0;
      padding-top: 0;
    }
    /deep/ .u-checkbox {
      padding: 6rpx 0;
    }
  }
  &__foot {
    background-color: #fff;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 26;
    box-shadow: 0px 0px 15rpx 0rpx rgba(0, 0, 0, 0.1);
  }
}
.space-cell {
  .title {
    padding: 24rpx;
    font-size: 28rpx;
    font-weight: 400;
    color: #787d85;
  }
  .content {
    padding: 12rpx 24rpx;
  }
}
.info {
  font-size: 24rpx;
  color: #999;
}
.return-record {
  margin-bottom: 12rpx;
  font-size: 26rpx;
  color: #333;
  &:not(:last-child) {
    border-bottom: 1rpx solid #eee;
  }
}
</style>
