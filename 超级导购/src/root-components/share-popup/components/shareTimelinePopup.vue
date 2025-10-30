<template>
  <view class="share-timeline-popup">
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
        <view class="content">
          <view class="content-group op-flex-y-center" @click="confirm('timeLine')">
            <view class="op-flex-x-center op-p-r-lg">
              <image style="width: 128rpx; height: 128rpx" mode="widthFix" :src="imageConfig.shareTimelineLogo1"></image>
            </view>
            <view class="op-flex op-flex-column op-flex-between op-flex-self-stretch">
              <view class="content-group_share-title">链接分享</view>
              <view class="content-group_share-tips op-m-t-20">一键分享至朋友圈</view>
            </view>
          </view>
          <view class="content-group op-m-t-30 op-flex-y-center" @click="confirm('imageAndVerbalTrick')">
            <view class="op-flex-x-center op-p-r-lg">
              <image style="width: 128rpx; height: 128rpx" mode="widthFix" :src="imageConfig.shareTimelineLogo2"></image>
            </view>
            <view class="op-flex op-flex-column op-flex-between op-flex-self-stretch">
              <view class="content-group_share-title">图片及话术分享</view>
              <view class="content-group_share-tips op-m-t-20">保存图片并复制话术手动分享至朋友圈</view>
            </view>
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import env from '@/utils/env'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/common`
const imageConfig = {
  close: `${imageOssPath}/close.png`,
  shareTimelineLogo1: `${imageOssPath}/share-timeline-logo1.png`,
  shareTimelineLogo2: `${imageOssPath}/share-timeline-logo2.png`
}

export default {
  props: {
    shareData: {
      type: Object,
      default: () => null
    },
    // 用于区分弹窗类型
    // const module = this.shareData.businessType || this.biType || ''
    // 这句代码的逻辑会因为 业务内的 businessType 跟当前模块的类型冲突 所以添加一个优先级最高的入参 modeType
    modeType: {
      type: String,
      default: ''
    },
    biType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      imageConfig,
      visible: false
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
    }
  }
}
</script>

<style lang="scss" scoped>
.share-timeline-popup {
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
    padding-bottom: 64rpx;
    .close-logo {
      width: 45rpx;
      height: 45rpx;
      position: absolute;
      top: 20rpx;
      right: 20rpx;
      z-index: 9;
    }
    .content {
      min-width: 600rpx;
      padding: 120rpx 44rpx 0;
      box-sizing: border-box;
      .content-group {
        padding: 50rpx 26rpx 50rpx;
        box-sizing: border-box;
        background-color: #eef4ff;
        border-radius: 16rpx;
      }
      .content-group_share-title {
        font-weight: 600;
        font-size: 36rpx;
        color: #4392ff;
      }
      .content-group_share-tips {
        font-weight: 400;
        font-size: 24rpx;
        color: #333333;
      }
    }
  }
}
</style>
