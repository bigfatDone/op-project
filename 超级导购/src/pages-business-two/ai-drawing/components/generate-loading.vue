<template>
  <view class="generate-loading-container" :style="contentStyle">
    <sl-image-custom
      width="100%"
      height="100%"
      src="MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/generate-bg.png"
      radius="16rpx"
      bgColor="transparent"
      :showLoading="false"
    ></sl-image-custom>
    <view class="spinner-container op-flex op-flex-column op-flex-xy-center">
      <view class="spinner">
        <view class="spinner-item"></view>
        <view class="spinner-item"></view>
        <view class="spinner-item"></view>
        <view class="spinner-item"></view>
        <view class="spinner-item"></view>
        <view class="spinner-item"></view>
      </view>
      <view class="spinner-text">生成中，请稍后…</view>
    </view>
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
.generate-loading-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.spinner-container {
  position: absolute;
  top: 0;
  right: 0;
  width: 100%;
  height: 100%;
  z-index: 99;
}
.spinner {
  width: 28rpx;
  height: 28rpx;
  animation: spinner-y0fdc1 2s infinite ease;
  transform-style: preserve-3d;
}

.spinner-item {
  background-color: rgba(0, 77, 255, 0.2);
  height: 100%;
  position: absolute;
  width: 100%;
  border: 2rpx solid #004dff;
}

.spinner-text {
  font-weight: 400;
  font-size: 18rpx;
  color: #333333;
  text-align: center;
  margin-top: 24rpx;
}

.spinner .spinner-item:nth-of-type(1) {
  transform: translateZ(-14rpx) rotateY(180deg);
}

.spinner .spinner-item:nth-of-type(2) {
  transform: rotateY(-270deg) translateX(50%);
  transform-origin: top right;
}

.spinner .spinner-item:nth-of-type(3) {
  transform: rotateY(270deg) translateX(-50%);
  transform-origin: center left;
}

.spinner .spinner-item:nth-of-type(4) {
  transform: rotateX(90deg) translateY(-50%);
  transform-origin: top center;
}

.spinner .spinner-item:nth-of-type(5) {
  transform: rotateX(-90deg) translateY(50%);
  transform-origin: bottom center;
}

.spinner .spinner-item:nth-of-type(6) {
  transform: translateZ(14rpx);
}

@keyframes spinner-y0fdc1 {
  0% {
    transform: rotate(45deg) rotateX(-25deg) rotateY(25deg);
  }

  50% {
    transform: rotate(45deg) rotateX(-385deg) rotateY(25deg);
  }

  100% {
    transform: rotate(45deg) rotateX(-385deg) rotateY(385deg);
  }
}
</style>
