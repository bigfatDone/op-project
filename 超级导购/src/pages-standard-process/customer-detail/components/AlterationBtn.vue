<template>
  <view class="alteration-btn" @click="goAlteration">
    <view class="op-flex-x-center">
      <u-image width="100rpx" height="100rpx" mode="heightFix" :lazyLoad="true" :src="alterationBtn"></u-image>
    </view>
    <view class="alteration-btn-text">需求变更</view>
  </view>
</template>
<script>
import env from '@/utils/env'
export default {
  props: {
    serviceId: {
      type: String,
      default: ''
    },
    orderId: {
      type: String,
      default: ''
    },
    taskName: {
      type: String,
      default: ''
    },
    source: {
      type: String,
      default: ''
    },
    brand: {
      type: String,
      default: ''
    },
    category: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      alterationBtn: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/customer/invite-btn.png`
    }
  },
  methods: {
    goAlteration() {
      // 需求变更
      this.$jumpTo({
        name: 'plan-taskalteration-index',
        params: {
          serviceId: this.serviceId,
          orderId: this.orderId,
          taskName: this.taskName,
          source: this.source,
          brand: this.brand,
          category: this.category
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.alteration-btn {
  position: fixed;
  width: 112rpx;
  bottom: 300rpx;
  right: 15rpx;
  z-index: 3;
  .alteration-btn-text {
    width: 112rpx;
    height: 34rox;
    line-height: 34rpx;
    border-radius: 999rpx;
    font-size: 24rpx;
    font-weight: 600;
    color: #fff;
    position: absolute;
    bottom: -10rpx;
    left: 0;
    background-color: #86a8ff;
    text-align: center;
  }
}
</style>
