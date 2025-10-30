<script>
export default {
  name: 'OrderEditWarningModel',
  data() {
    return {
      show: false,
      showEditPhone: false,
      confirmCallback: null,
      cancelCallback: null,
      phone: null,
      signCustomerTel: null,
      orderInfo: null
    }
  },
  methods: {
    showModal(orderInfo) {
      this.orderInfo = orderInfo
      this.show = true
    },
    confirm() {
      this.show = false
      this.$jumpTo({
        name: 'state-subsidy',
        params: {
          subsidyOrderId: this.orderInfo?.id || 0,
          activityId: this.orderInfo?.activityId || 0,
          title: this.orderInfo?.name || this.orderInfo?.activityName || '补贴活动', // 无活动名称时，默认显示“补贴活动”
          activityCategoryType: this.orderInfo?.categoryType,
          actionType: 'EDIT'
        }
      })
    },
    closeShow() {
      this.show = false
    }
  }
}
</script>

<template>
  <view>
    <u-modal
      :show="show"
      title="重要提醒"
      cancelText="取消"
      confirmText="我已确定，去修改"
      @confirm="confirm"
      @cancel="closeShow"
      @close="closeShow"
      showCancelButton
      :closeOnClickOverlay="true"
    >
      <view class="slot-content">
        <view>订单修改后需要做的：</view>
        <view>①商场自行需要作废原送货单和安装验收单，重新发给客户签约；</view>
        <view>②重传不带水印的产品实物图；</view>
        <view>③集团冲红原发票，重开发票。</view>
        <view class="tip-normal">
          国补订单原则上不允许修改，若确实因商场把数量或产品类别填写错误导致提供不了对应产品实物图的才开放修改。
        </view>
        <view class="tip-warning">请商场确保国补订单真实性，严禁作假骗补，一经发现将取消国补资格并承担相应处罚！</view>
      </view>
    </u-modal>
  </view>
</template>

<style scoped lang="scss">
.slot-content {
  font-size: 24rpx;
  color: #333333;
  .tip-normal {
    margin: 24rpx 0;
  }
  .tip-warning {
    color: red;
  }
}
</style>
