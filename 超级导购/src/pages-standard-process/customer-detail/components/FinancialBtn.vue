<template>
  <view class="alteration-btn" @click="collectMoney">
    <view class="op-flex-x-center">
      <u-image width="100rpx" height="100rpx" mode="heightFix" :lazyLoad="true" :src="collectBtnLogo"></u-image>
    </view>
    <view class="alteration-btn-text">收款</view>
  </view>
</template>
<script>
import { objectToQuery } from '@/utils/tools'
import env from '@/utils/env'
export default {
  props: {
    serviceId: {
      type: [String, Number],
      default: ''
    },
    customerId: {
      type: [String, Number],
      default: ''
    },
    serviceType: {
      type: [String, Number],
      default: ''
    }
  },
  data() {
    return {
      collectBtnLogo: `${env.ossProUrl}/MTDS/sale-tool-frontend/images/customer/shoukuan.png`
    }
  },
  methods: {
    collectMoney() {
      if (!this.serviceId || !this.customerId || !this.serviceType) {
        return
      }
      const params = {
        isNeedAuth: 'no',
        serviceId: this.serviceId,
        customerId: this.customerId,
        serviceType: this.serviceType,
        scope: this.serviceType,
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
    }
  }
}
</script>
<style lang="scss" scoped>
.alteration-btn {
  position: fixed;
  width: 112rpx;
  bottom: 430rpx;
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
