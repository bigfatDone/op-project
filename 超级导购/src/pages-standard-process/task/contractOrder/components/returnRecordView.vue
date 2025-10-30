<template>
  <view class="contract-view op-bg-fff op-flex op-flex-between op-flex-items-center" @click="goToDetail">
    <view class="card-title">审核详情</view>
    <view class="op-flex op-flex-items-baseline">
      <view class="op-p-r-sm">
        <u-text text="查看" color="#999" size="12"></u-text>
      </view>
      <view>
        <u-icon name="arrow-right" size="12"></u-icon>
      </view>
    </view>
  </view>
</template>
<script>
export default {
  props: {
    returnNewDetails: {
      type: Object,
      default: () => {}
    },
    orderId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {}
  },
  methods: {
    goToDetail() {
      this.$jumpTo({
        name: 'standard-process-task-returnRecordDetails',
        params: {
          orderId: this.orderId,
          confirmType: this.returnNewDetails.standardTaskCode,
          standardNodeCode: this.returnNewDetails.standardNodeCode,
          taskName: this.returnNewDetails.taskName
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.contract-view {
  margin: 16rpx 26rpx 0;
  border-radius: 12rpx;
  padding: 24rpx;
}
.card-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  line-height: 48rpx;
}
</style>
