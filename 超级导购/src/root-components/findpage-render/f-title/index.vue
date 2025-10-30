<template>
  <view :class="[setting.marginX ? 'op-p-x-lg' : '']">
    <!-- <view class="package-title op-p-y-lg" :class="titleClass">{{ value.title }}</view> -->
    <view>
      <view class="f-title">
        <image class="f-title-image" mode="widthFix" :src="TR"></image>
        <text class="f-title-text">{{ value.title }}</text>
        <image class="f-title-image" mode="widthFix" :src="TL"></image>
      </view>
    </view>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
export default {
  name: 'DiscoveryTitle',
  props: {
    setting: {
      type: Object,
      default: () => {
        return {}
      }
    },
    align: {
      type: Object,
      default: () => {
        return {}
      }
    },
    type: {
      type: Object,
      default: () => {
        return {}
      }
    },
    value: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      TL: handlePath('/MTDS/sale-tool-frontend/images/findpage/TL.png', 100, true),
      TR: handlePath('/MTDS/sale-tool-frontend/images/findpage/TR.png', 100, true)
    }
  },
  computed: {
    // titleClass() {
    //   return [this.type?.model || 'sm', this.align?.model || 'center']
    // }
  }
}
</script>

<style lang="scss" scoped>
// .package-title {
//   color: #000;
//   font-weight: 500;
//   &.lg {
//     font-size: 36rpx;
//   }
//   &.base {
//     font-size: 32rpx;
//   }
//   &.sm {
//     font-size: 28rpx;
//   }
//   &.left {
//     text-align: left;
//   }
//   &.right {
//     text-align: right;
//   }
//   &.center {
//     text-align: center;
//   }
// }
.f-title {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0;
  .f-title-image {
    width: 64rpx;
    height: 10rpx;
  }
  .f-title-text {
    padding: 0 20rpx;
    font-weight: 500;
    font-size: 36rpx;
    color: #3b4255;
  }
}
</style>
