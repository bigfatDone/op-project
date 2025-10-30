<template>
  <u-popup
    :show="showPopup"
    mode="center"
    ref="Popup"
    bgColor="transparent"
    @close="close"
    :safeAreaInsetBottom="false"
    customStyle="zIndex:999"
  >
    <view class="popup-content">
      <div class="bg"></div>
      <div class="bg-cut"></div>
      <div class="content-panel op-flex-column">
        <div class="title" v-if="title">
          {{ options.title || title }}
        </div>
        <slot>
          <text class="content op-flex-1" v-if="options.content || content">{{ options.content || content }}</text>
        </slot>

        <div class="btns-panel op-flex">
          <div v-if="showCancelButton" class="btn cancel op-flex-1" @click="cancel">{{ options.cancelText || cancelText }}</div>
          <div v-if="showConfirmButton" class="btn confirm op-flex-1" @click="confirm">{{ options.confirmText || confirmText }}</div>
        </div>
        <div class="skip" v-if="skip" @click="confirm">{{ skip }}</div>
      </div>
    </view>
    <div class="op-flex-xy-center op-p-t-lg" @click="close">
      <div class="close-panel">
        <u-icon name="close-circle" size="60rpx" color="rgba(255,255,255,0.7)"></u-icon>
      </div>
    </div>
  </u-popup>
</template>

<script>
// import { asyncRequest } from '@/services'
export default {
  props: {
    title: {
      type: String,
      default: ''
    },
    skip: {
      type: String,
      default: ''
    },
    content: {
      type: String,
      default: ''
    },
    confirmText: {
      type: String,
      default: '确认'
    },
    cancelText: {
      type: String,
      default: '取消'
    },
    showConfirmButton: {
      type: Boolean,
      default: true
    },
    showCancelButton: {
      type: Boolean,
      default: false
    },
    autoHide: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      showPopup: false,
      options: {
        close: null,
        confirm: null,
        cancel: null
      }
    }
  },
  methods: {
    show(options) {
      this.options = options || {}
      this.showPopup = true
    },
    hide() {
      this.showPopup = false
    },
    close() {
      if (this.options.close && typeof this.options.close === 'function') {
        this.options.close()
      }
      this.$emit('close')
      this.showPopup = false
    },
    confirm() {
      if (this.options.confirm && typeof this.options.confirm === 'function') {
        this.options.confirm()
      }
      this.$emit('confirm')
      if (this.autoHide) {
        this.showPopup = false
      }
    },
    cancel() {
      this.showPopup = false
    }
  }
}
</script>
<style lang="scss" scoped>
.popup-content {
  width: 600rpx;
  min-height: 400rpx;
  box-sizing: border-box;
  padding: 60rpx 40rpx;
  // height: 533rpx;
  background: #ffffff;
  border-radius: 20rpx;
  position: relative;
  overflow: hidden;
  .bg {
    position: absolute;
    left: 0;
    top: 0;
    right: 0;
    height: 233rpx;
    background: linear-gradient(0deg, #ffffff, #d1deff);
    border-radius: 20rpx;
    // z-index: -1;
  }
  .bg-cut {
    position: absolute;
    left: 5rpx;
    top: 185rpx;
    width: 606rpx;
    height: 86rpx;
    background-color: #fff;
    transform: rotate(-8deg);
  }
  .content-panel {
    position: relative;
    z-index: 3;
    .content {
      padding: 25rpx 0 15rpx;
      text-align: center;
      font-size: 32rpx;
      line-height: 54rpx;
      font-family: PingFang SC;
      font-weight: 400;
      color: #303030;
    }
  }

  .title {
    height: 110rpx;
    line-height: 110rpx;
    font-size: 48rpx;
    font-weight: 600;
    color: #4378ff;
    text-align: center;
  }
  .skip {
    font-size: 28rpx;
    font-weight: 400;
    color: #4378ff;
    padding-top: 24rpx;
    text-align: center;
  }
  .btns-panel {
    margin-top: 54rpx;
    .btn {
      height: 100rpx;
      line-height: 100rpx;
      text-align: center;
      border-radius: 4rpx;
      font-size: 34rpx;
      font-weight: 600;
      &.cancel {
        background: #e7e7e7;
        color: #303030;
      }
      &.confirm {
        color: #ffffff;
        background: #4378ff;
      }
      & + .btn {
        margin-left: 30rpx;
      }
    }
  }
}
</style>
