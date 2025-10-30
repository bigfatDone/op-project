<template>
  <view>
    <view class="customer-info-panel">
      <view class="customer-info-bg"></view>
      <!--提示语-->
      <TipsInfo :detail="customerInfo" />
      <!-- 信息卡 -->
      <BaseInfo
        class="info-card-panel"
        :detail="customerInfo"
        @telDecrypt="
          (tel) => {
            customerInfo.tel = tel
          }
        "
        @refresh="refresh"
      />
      <!-- 操作轨迹 -->
      <OperateTrail :operateTrailList="operateTrailList" />
      <!-- 跟进轨迹 -->
      <FollowTrail :service-id="customerInfo.crmServiceId" :customer-id="bringOrderId" />
      <!-- 结算信息 -->
      <SettlementInfo
        ref="SettlementInfoRef"
        :companyId="companyId"
        :detail="customerInfo"
        @confirmSettlement="handleConfirmSettlement"
        @rejectSettlement="handleShowRejectResonPopup"
        @update="initStart"
      ></SettlementInfo>
      <!-- 品类流程信息 -->
      <CategoryProcessInfo
        ref="CategoryProcessInfoRef"
        :detail="customerInfo"
        @update-detail="handleUpdatePage"
        @update-decorate-amount="handleUpdateDecorateAmount"
      ></CategoryProcessInfo>
    </view>
    <u-popup
      :show="showRejectResonPopup"
      mode="center"
      @close="showRejectResonPopup = false"
      round="12rpx"
      zIndex="999999"
      :safeAreaInsetBottom="false"
    >
      <view class="dialog-content op-flex-column op-p-x-40 op-p-t-40">
        <view class="title op-flex-xy-center op-p-b-50">温馨提示</view>
        <view class="content op-flex-column">
          <view class="op-required:before op-p-b-sm">驳回原因：</view>
          <u--textarea v-model="rejectReason" maxlength="100" count disabledColor="transparent" placeholder="请输入驳回原因"></u--textarea>
        </view>
      </view>
      <view class="popup-bottom-btn op-flex-row op-flex-y-center op-flex-between op-m-t-40">
        <view class="button cancel op-flex-xy-center" @click="handleCloseRejectResonPopup">取消</view>
        <view class="button confirm op-flex-xy-center" @click="handleRejectSettlement">确认驳回</view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { formatDate, asyncdDelay } from '@/utils/tools'
import TipsInfo from '../components/TipsInfo.vue'
import BaseInfo from '../components/BaseInfo.vue'
import SettlementInfo from '../components/SettlementInfo.vue'
import OperateTrail from '../components/OperateTrail.vue'
import FollowTrail from '../components/FollowTrail.vue'
import CategoryProcessInfo from '../components/CategoryProcessInfo.vue'
import { customerStatusMap } from '@/pages-super-broker/static/index'

export default {
  components: {
    TipsInfo,
    BaseInfo,
    OperateTrail,
    FollowTrail,
    SettlementInfo,
    CategoryProcessInfo
  },
  data() {
    return {
      showPopup: false,
      showPicker: false,
      currentStatusIndex: 0,
      customerInfo: {},
      bringOrderId: '',
      brokerId: '',
      todoId: '',
      companyId: '',
      params: {
        settlementList: [],
        isUnifiedSettlement: null
      },
      showRejectResonPopup: false,
      rejectReason: '',
      currentSettleApplyId: '',
      operateTrailList: [] // 操作轨迹
    }
  },
  methods: {
    formatDate,
    handleUpdatePage() {
      setTimeout(() => {
        this.getDetail()
        this.handleUpdateDecorateAmount()
      }, 1000)
    },

    // 客户详情
    async getDetail() {
      const { status, data, message } = await this.$http('broker/getBrokerCustomerInfo', {
        id: this.bringOrderId
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.customerInfo = JSON.parse(JSON.stringify(data)) || {}
      this.brokerId = this.customerInfo.brokerId
    },

    // 操作轨迹
    async getOperateTrailList() {
      const { status, data, message } = await this.$http('broker/getBrokerCustomerBehavior', {
        customerId: this.bringOrderId
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.operateTrailList = data || []
    },

    // 确认佣金结算
    async handleConfirmSettlement(e) {
      const params = {
        settleApplyId: e?.settleApplyId,
        isConfirm: true,
        transferType: e?.transferType,
        todoId: e?.todoId,
        customerSettleCoList: e?.customerSettleCoList
      }
      const { status, message } = await this.$http('broker/confirmCustomerSettleApply', params)
      if (!status) {
        message && this.$Toast(message)
        return
      }
      await asyncdDelay(500)
      this.currentStatusIndex = 2
      this.initStart()
    },

    // 驳回结算
    async handleRejectSettlement() {
      if (!this.currentSettleApplyId) {
        return
      }
      if (!this.rejectReason) {
        this.$Toast('请填写驳回原因！')
        return
      }
      const params = {
        settleApplyId: this.currentSettleApplyId,
        isConfirm: false,
        todoId: this.todoId,
        orgRejectReason: this.rejectReason
      }
      const { status, message } = await this.$http('broker/confirmCustomerSettleApply', params)
      if (!status) {
        message && this.$Toast(message)
        return
      }
      await asyncdDelay(500)
      this.initStart()
      this.rejectReason = ''
      this.showRejectResonPopup = false
    },
    handleCloseRejectResonPopup() {
      this.showRejectResonPopup = false
      this.rejectReason = ''
    },
    handleShowRejectResonPopup(data) {
      this.currentSettleApplyId = data?.settleApplyId
      this.showRejectResonPopup = true
    },
    // 更新结算信息
    handleUpdateDecorateAmount() {
      this.$refs.SettlementInfoRef.initStart({
        currentIndex: this.currentStatusIndex,
        bringOrderId: this.bringOrderId,
        brokerId: this.brokerId,
        brokerName: this.customerInfo.brokerName,
        todoId: this.todoId,
        customerId: this.customerInfo.id
      })
    },

    async initStart() {
      await this.getDetail()
      await this.getOperateTrailList()
      this.$refs.SettlementInfoRef.initStart({
        currentIndex: this.currentStatusIndex,
        bringOrderId: this.bringOrderId,
        brokerId: this.brokerId,
        brokerName: this.customerInfo.brokerName,
        todoId: this.todoId,
        customerId: this.customerInfo.id
      })
      this.$refs.CategoryProcessInfoRef.initStart({ bringOrderId: this.bringOrderId })
    },
    refresh(type = 'invalid') {
      if (type === 'invalid') {
        this.getDetail()
      } else {
        this.$back()
      }
    }
  },
  onLoad(query) {
    this.query = query
    this.bringOrderId = query?.bringOrderId || ''
    this.brokerId = query?.brokerId || ''
    this.todoId = query?.todoId || ''
    this.companyId = query?.companyId || ''
    const currentStatusIndex = query?.currentStatusIndex || '0'
    if (currentStatusIndex) {
      this.currentStatusIndex = parseInt(currentStatusIndex)
    }
    this.initStart()
  }
}
</script>
<style lang="scss" scoped>
.customer-info-panel {
  position: relative;
  padding-bottom: 20rpx;
  .customer-info-bg {
    height: 513rpx;
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    z-index: -1;
    background: linear-gradient(0deg, #f1f3f5 0%, #4378ff 100%);
  }
}
.dialog-content {
  width: 545rpx;
  font-size: 28rpx;
  color: #666666;
  .title {
    text-align: center;
    font-size: 36rpx;
    color: #333333;
    font-weight: bold;
    padding-bottom: 48rpx;
  }
}
.popup-bottom-btn {
  width: 100%;
  border-top: 1rpx solid #eee;
  .button {
    width: calc(100% / 2);
    height: 120rpx;
    line-height: 100rpx;
    text-align: center;
    font-size: 34rpx;
    color: #333333;
    font-weight: bold;
  }
  .cancel {
    color: #333333;
    border-right: 1rpx solid #eee;
  }
  .confirm {
    color: #3278ff;
  }
}
</style>
