<template>
  <view class="case-landscape-popup">
    <u-popup
      :show="visible"
      mode="center"
      :customStyle="{
        borderRadius: '16rpx',
        overflow: 'hidden'
      }"
      :closeOnClickOverlay="false"
      :safeAreaInsetTop="false"
      :safeAreaInsetBottom="false"
      @close="close"
    >
      <view class="container-bg"></view>
      <view class="container">
        <image class="close-logo" mode="widthFix" :src="imageConfig.close" @click="close"></image>
        <view class="tips1">即将进入全屏演示模式</view>
        <view class="tips2">请选择投屏内容</view>
        <view class="content op-flex-xy-center op-flex-between">
          <view class="content-group op-flex-1">
            <view class="op-flex-x-center op-p-b-30">
              <image style="width: 135rpx; height: 135rpx" mode="widthFix" :src="imageConfig.images"></image>
            </view>
            <u-button
              text="图集投屏"
              shape="circle"
              color="linear-gradient(to right, #4378FF 0%, #2F80ED 100%)"
              @click="confirm('images')"
            ></u-button>
          </view>
          <view class="content-group op-flex-1 op-m-l-30" v-if="url720">
            <view class="op-flex-x-center op-p-b-30">
              <image style="width: 135rpx; height: 135rpx" mode="widthFix" :src="imageConfig.logo720"></image>
            </view>
            <u-button
              text="720全景投屏"
              shape="circle"
              color="linear-gradient(to right, #4378FF 0%, #2F80ED 100%)"
              @click="confirm('720')"
            ></u-button>
          </view>
        </view>
        <view class="problem op-m-y-lg op-text-center" @click="handleGuide">如何投屏?</view>
        <view class="op-m-x-lg close-btn">
          <u-button :custom-style="closeBtnStyle" iconColor="#666" text="关闭" plain shape="circle" @click="close()"></u-button>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import env from '@/utils/env'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/case/case-landscape`
const imageConfig = {
  logo720: `${imageOssPath}/720.png`,
  close: `${imageOssPath}/close.png`,
  images: `${imageOssPath}/images.png`
}
export default {
  props: {
    url720: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      imageConfig,
      visible: false,
      closeBtnStyle: {
        width: '213rpx'
      }
    }
  },
  methods: {
    // 关闭弹窗
    show() {
      this.visible = true
    },
    // 关闭弹窗
    close() {
      this.visible = false
    },
    confirm(type) {
      this.close()
      this.$emit('confirm', type)
    },
    // 投屏指引
    handleGuide() {
      this.$jumpTo({ name: 'landscape-screen-guide' })
    }
  }
}
</script>

<style lang="scss" scoped>
.case-landscape-popup {
  .container-bg {
    position: absolute;
    top: 0;
    width: 100%;
    height: 139rpx;
    background: linear-gradient(360deg, #ffffff 0%, #c8d8ff 100%);
    z-index: 1;
  }
  .container {
    position: relative;
    background-color: transparent;
    z-index: 2;
    border-radius: 24rpx;
    padding-bottom: 52rpx;
    .close-logo {
      width: 45rpx;
      height: 45rpx;
      position: absolute;
      top: 20rpx;
      right: 20rpx;
      z-index: 9;
    }
    .problem {
      font-size: 28rpx;
      font-weight: 400;
      color: #666666;
      line-height: 40rpx;
      text-decoration: underline;
      margin-top: 44rpx;
    }
    .close-btn {
      // margin-top: 24rpx;
      margin-top: 44rpx;
    }
    .tips1 {
      font-size: 32rpx;
      font-weight: 400;
      color: #333333;
      line-height: 45rpx;
      text-align: center;
      margin-top: 68rpx;
    }
    .tips2 {
      font-size: 36rpx;
      font-weight: 600;
      color: #4392ff;
      line-height: 50rpx;
      text-align: center;
      margin-top: 10rpx;
    }
    .content {
      min-width: 600rpx;
      padding: 56rpx 44rpx 0;
      box-sizing: border-box;
      .content-group {
        padding: 50rpx 20rpx 30rpx;
        box-sizing: border-box;
        background-color: #eef4ff;
        border-radius: 16rpx;
      }
    }
  }
}
</style>
