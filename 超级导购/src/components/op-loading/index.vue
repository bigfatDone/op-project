<template>
  <view class="pages-my__loading op-flex-xy-center" v-if="value" :style="contentStyle">
    <sl-icon name="logo1" color="#fff" size="30" :customStyle="loadingIconStyle"></sl-icon>
    <view class="loading">
      <view class="circle-border">
        <view class="circle-core"></view>
      </view>
    </view>
    <view class="text" v-if="text">{{ text }}</view>
  </view>
</template>

<script>
import { objectToStyle } from '@/utils/tools.js'
export default {
  props: {
    value: {
      type: Boolean,
      default: false
    },
    scale: {
      type: [Number, String],
      default: 1
    },
    backgroundColor: {
      type: String,
      default: 'transparent'
    },
    text: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      loadingIconStyle: {
        background: '-webkit-linear-gradient(0deg, #89B6FF 0%, #517FFF 100%)',
        '-webkit-background-clip': 'text',
        'background-clip': 'text',
        '-webkit-text-fill-color': 'transparent',
        'ext-fill-color': 'transparent',
        display: 'inline-block',
        color: 'transparent'
      }
    }
  },
  computed: {
    contentStyle() {
      return objectToStyle({
        transform: `scale(${this.scale})`,
        'background-color': this.backgroundColor
      })
    }
  },
  async mounted() {},
  methods: {}
}
</script>
<style lang="scss" scoped>
.pages-my__loading {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #fff;
  z-index: 99;
  .loading {
    position: absolute;
  }
  .text {
    position: absolute;
    margin-top: 190rpx;
    color: #517fff;
  }

  .circle-border {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 114rpx;
    height: 114rpx;
    transform: translate(-57rpx, -57rpx);
    border-radius: 5rpx;
    .circle-core {
      position: absolute;
      left: 0;
      top: 0;
      right: 0;
      bottom: 0;
      border-radius: 50%;
      background: conic-gradient(#517fff 20%, #fff 90%);
      --mask: radial-gradient(closest-side, transparent 90%, black 90%);
      -webkit-mask-image: var(--mask);
      mask-image: var(--mask);
      animation: spin 1s linear 0s infinite;
      &::after {
        content: '';
        position: absolute;
        width: 7rpx;
        height: 7rpx;
        top: 0;
        left: 50%;
        border-radius: 7rpx;
        background-color: #517fff;
        z-index: 99;
      }
    }
  }

  @keyframes spin {
    from {
      transform: rotate(0);
    }
    to {
      transform: rotate(360deg);
    }
  }
}
</style>
