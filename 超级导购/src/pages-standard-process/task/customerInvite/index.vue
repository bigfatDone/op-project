<template>
  <view>
    <view>
      <!-- 批量办理服务单 -->
      <OrderTaskSelector
        v-if="operationType !== 'detail'"
        ref="multipleHandleOrderRef"
        v-model="checkedServiceOrder"
        :serviceId="serviceId"
        :orderId="orderId"
        :taskId="taskId"
        :standardTaskCode="standardTaskCode"
      />
    </view>
    <view class="form op-m-20 op-p-30 op-bg-fff">
      <view class="op-flex op-flex-between">
        <view class="op-flex-1 form-title">客户邀约信息</view>
        <view class="form-collapse op-flex-end">
          <view class="op-flex op-m-r-10" @click="showMore = !showMore">
            收起
            <u-icon :name="showMore ? 'arrow-up' : 'arrow-down'" color="#999" size="24rpx"></u-icon>
          </view>
        </view>
      </view>
      <template v-if="showMore">
        <sl-cell title="邀约时间" borderIndent="0" padding="20rpx 0" titleSize="30rpx" :border="true" required>
          <view class="op-flex" @click="chooseDate">
            <view class="op-flex-y-center" :class="!formData.confirmDt ? 'op-color-999' : ''">
              {{ formData.confirmDt ? $u.timeFormat(formData.confirmDt, 'yyyy-mm-dd hh:MM:ss') : '请选择邀约时间' }}
            </view>
            <view class="op-flex-end op-flex-y-center op-m-l-10"><sl-icon name="xiangyoujiantou1" color="#999" size="10"></sl-icon></view>
          </view>
        </sl-cell>
        <sl-cell title="备注" borderIndent="0" padding="20rpx 0" titleSize="30rpx" :border="true">
          <view>
            <u-input
              size="mini"
              border="none"
              inputAlign="right"
              v-model="formData.remark"
              :disabled="operationType !== 'edit'"
              :placeholder="operationType !== 'edit' ? '' : '请输入备注'"
            />
          </view>
        </sl-cell>
        <sl-cell title="语音备注" borderIndent="0" padding="20rpx 0" titleSize="30rpx" titleWidth="130rpx" :border="true">
          <view>
            <sl-recorder
              v-model="formData.voiceAttachments"
              :multiple="true"
              :disabled="operationType !== 'edit'"
              text-color="#4378ff"
            ></sl-recorder>
          </view>
        </sl-cell>
        <sl-cell borderIndent="0" padding="20rpx 0" titleSize="30rpx" :border="false">
          <view slot="title">展示效果图</view>
        </sl-cell>
        <view class="op-p-x-20">
          <view>
            <SpaceUpload
              v-model="formData.attachments"
              :maxCount="3"
              :hasCaxa="false"
              :showCameraBtn="false"
              customUploadBtn="初稿渲染图"
              :capture="['album']"
              :deletable="operationType === 'edit'"
              :disabled="operationType !== 'edit'"
              @customUploadBtnClick="choosePics"
            ></SpaceUpload>
          </view>
          <view class="file-tips" v-if="operationType !== 'edit' && !formData.attachments.length">暂无附件</view>
          <view class="file-tips op-m-t-20">从方案初稿中选择3张效果图推送给客户查看，客户在【欧派家居小程序】可查看</view>
        </view>
      </template>

      <view class="form-footer op-flex op-bg-fff" v-if="operationType !== 'detail'">
        <view class="op-flex-1 op-p-30" v-if="operationType === 'change'">
          <u-button type="primary" shape="circle" @click="taskChange()">任务变更</u-button>
        </view>
        <template v-else>
          <view class="op-flex-1 op-p-30">
            <u-button type="primary" shape="circle" @click="handleTask('save')">保存任务</u-button>
          </view>
          <view class="op-flex-1 op-p-30">
            <u-button type="primary" shape="circle" @click="handleTask('submit')">任务完成</u-button>
          </view>
        </template>
      </view>
    </view>

    <u-datetime-picker
      :show="showDatePicker"
      :minDate="new Date().getTime()"
      v-model="formData.confirmDt"
      mode="datetime"
      @confirm="confirmDate"
      @cancel="showDatePicker = false"
    ></u-datetime-picker>

    <!-- 需求变更按钮 -->
    <AlterationBtn
      :serviceId="serviceId"
      :orderId="orderId"
      :taskName="query.title"
      :source="standardTaskCode"
      :brand="query.brand"
      :category="query.category"
    ></AlterationBtn>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { getQrCodeContent, isObject, waitForUserInfo } from '@/utils/tools.js'
import OrderTaskSelector from '@/pages-standard-process/task/components/orderTaskSelector.vue'
import AlterationBtn from '@/pages-standard-process/customer-detail/components/AlterationBtn.vue'
import SpaceUpload from '@/pages-standard-process/task/components/spaceUpload/index.vue'
export default {
  components: { OrderTaskSelector, AlterationBtn, SpaceUpload },
  data() {
    return {
      operationType: '', // view查看 handle办理
      serviceId: '',
      orderId: '',
      taskId: '',
      standardTaskCode: '',
      query: null,
      timer: null,
      showMore: true,
      showDatePicker: false,
      taskInfo: {},
      checkedServiceOrder: [],
      formData: {
        confirmDt: null,
        remark: '',
        attachments: [],
        voiceAttachments: []
      },
      orderSimpleInfo: {},
      brandName: '',
      categoryName: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    chooseDate() {
      if (this.operationType === 'detail') {
        return
      }
      this.showDatePicker = true
    },
    confirmDate(ev) {
      this.showDatePicker = false
    },
    choosePics(e) {
      if (this.operationType !== 'edit') {
        return
      }
      const orderList = this.checkedServiceOrder.map((item) => {
        return {
          orderId: item.orderId,
          brandName: item.brandName,
          categoryName: item.categoryName
        }
      })
      if (!orderList.length) {
        orderList.push({ orderId: this.query?.orderId || this.taskInfo?.orderId, brandName: brandName, categoryName: categoryName })
      }
      this.$jumpTo({ name: 'choose-effect-pic', params: { orderList: JSON.stringify(orderList) } })
    },
    async taskChange() {
      const params = {
        schemeConfirmId: this.taskInfo?.id,
        confirmDt: this.formData.confirmDt,
        businessId: this.orderId
      }
      const { status, message } = await this.$http('standardProcess/updateVisitInfo', params, { loading: 'loading' })
      if (!status) {
        this.$Toast(message)
        return
      }
      this.$Toast('操作成功')
      this.$back()
    },
    // 保存/提交任务
    async handleTask(type) {
      if (type === 'submit' && !this.formData.confirmDt) {
        return this.$Toast('请选择邀约时间')
      }

      this.$refs.multipleHandleOrderRef.handleMultiTask({
        dealStatus: type,
        businessData: { ...this.formData },
        attachmentsPathList: ['attachments'],
        successTips: '操作成功',
        errorTips: '操作失败',
        callback: (status) => {
          if (status) {
            if (type === 'save') {
              this.getDetail()
            } else if (type === 'submit') {
              this.$back()
            }
          }
        }
      })
    },
    // 提交任务
    async instanceTaskDeal(nextTask) {
      const params = {
        id: this.query?.taskId,
        businessId: this.taskInfo?.orderId || this.query.orderId,
        planStartDt: this.taskInfo?.planStartDt,
        planCompleteDt: this.taskInfo?.planCompleteDt,
        createDt: this.taskInfo?.createDt,
        actCompleteDt: this.taskInfo?.actCompleteDt,
        businessData: { ...this.formData },
        nextTask: nextTask
      }
      const { status, message } = await this.$http('todoTask/instanceTaskDeal', params)
      if (!status) {
        this.$Toast(message || '任务提交失败')
        return
      }
      this.$Toast('任务提交成功')
      this.$back()
    },
    async getDetail() {
      if (!this.query?.orderId) {
        return
      }
      const { status, data } = await this.$http('todoTask/orderConfirmDetail', {
        orderId: this.query.orderId,
        confirmType: this.query?.standardTaskCode || 't_kehuyaoyue',
        standardNodeCode: this.query?.standardNodeCode || 'n_fangansheji'
      })
      if (!status || !data) {
        return
      }
      this.taskInfo = data
      this.formData = data
      Object.keys(this.formData).forEach((key) => {
        this.formData[key] = data[key]
      })
      if (!this.formData.confirmDt) {
        this.formData.confirmDt = new Date().getTime()
      }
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
      this.brandName = this.orderSimpleInfo.brandName
      this.categoryName = this.orderSimpleInfo.categoryName
    }
  },
  async onLoad(query) {
    await this.getQrCodeQueryParams(query)
    this.query = query
    this.orderId = query?.orderId
    this.taskId = query?.taskId
    this.serviceId = query?.serviceId
    this.standardTaskCode = query?.standardTaskCode
    this.operationType = query?.operateType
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
        title: decodeURI(query.title)
      })
    }
    await this.getDetail()
    await this.getOrderSimpleInfo()

    if (this.operationType === 'edit') {
      // 定时器每2min自动保存
      this.timer = setInterval(() => {
        this.handleTask('save')
      }, 1000 * 60 * 2)
    }

    uni.$on('TASK_CUSTOMER_INVITE', this.instanceTaskDeal)
    uni.$on('CHOOSE_EFFECT_PICS', (list) => {
      list.forEach((item) => {
        delete item?.id
      })
      this.formData.attachments = this.formData.attachments.concat(list).splice(0, 3)
      this.$forceUpdate()
    })
  },
  onUnload() {
    uni.$off('TASK_CUSTOMER_INVITE')
    uni.$off('CHOOSE_EFFECT_PICS')

    clearInterval(this.timer)
  }
}
</script>
<style lang="scss" scoped>
.form {
  border-radius: 16rpx;
  &-title {
    font-family: PingFangSC-SNaNpxibold;
    font-weight: 600;
    font-size: 34rpx;
    color: #333;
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
  &-footer {
    width: 100%;
    position: fixed;
    z-index: 9;
    left: 0;
    bottom: 0;
  }
}
.choose-wrap {
  width: 146rpx;
  padding: 20rpx 10rpx;
  background: #fff;
  font-size: 18rpx;
  border: 1rpx solid #f2f3f5;
  border-radius: 8rpx;
  color: #999999;
  &-button {
    height: 22rpx;
    border-radius: 20rpx;
    border: 1rpx solid #f2f3f5;
    font-weight: 700;
  }
}
</style>
