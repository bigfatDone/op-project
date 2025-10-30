<template>
  <view class="generate-fail-container op-flex op-flex-column op-flex-xy-center" :style="contentStyle">
    <sl-image-custom
      width="62rpx"
      height="48rpx"
      src="MTDS/sale-tool-frontend/images/common/no-picture-2.png"
      radius="16rpx"
      bgColor="transparent"
      ossProcess="400"
      :showLoading="false"
    ></sl-image-custom>
    <view class="fail-text">出图失败，请重试</view>
  </view>
</template>

<script>
import { objectToStyle } from '@/utils/tools'
export default {
  props: {
    scale: {
      type: [Number, String],
      default: 1
    }
  },
  data() {
    return {}
  },
  computed: {
    contentStyle() {
      return objectToStyle({
        transform: `scale(${this.scale})`
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.generate-fail-container {
  position: relative;
  width: 100%;
  height: 100%;
  background: #edf1f4;
  border: 1rpx solid #ededed;
  border-radius: 16rpx;
}
.fail-text {
  font-weight: 400;
  font-size: 18rpx;
  color: #999999;
  text-align: center;
  margin-top: 10rpx;
}
</style>
