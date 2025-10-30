<template>
  <view class="calling-card__card-template">
    <view class="content" :class="templateType" v-if="['template1', 'template2'].includes(templateType)">
      <image class="bg" :src="imageConfig.bg1" mode="scaleToFill" />
      <view class="op-flex op-flex-between zindex10 op-height-100">
        <view class="profile op-flex-y-center">
          <u-image width="160rpx" height="160rpx" mode="aspectFill" shape="circle" :lazyLoad="false" :src="avatarSrc"></u-image>
        </view>
        <view class="info op-m-l-lg op-flex-1 zindex10 op-height-100">
          <CardTemplateInfo class="op-height-100" :callingCardInfo="callingCardInfo"></CardTemplateInfo>
        </view>
        <view class="right op-flex-xy-center op-flex-column op-m-r-10">
          <view class="qrcode">
            <u-image width="110rpx" height="110rpx" mode="aspectFill" :lazyLoad="false" :src="qrcodeSrc"></u-image>
          </view>
          <view style="width: 100%; height: 30rpx"></view>
        </view>
      </view>
    </view>
    <view class="content" :class="templateType" v-if="['template3'].includes(templateType)">
      <image class="bg" :src="imageConfig.bg1" mode="scaleToFill" />
      <view class="op-flex-y-center op-flex-between zindex10 op-height-100">
        <view class="profile op-flex-y-center">
          <u-image width="260rpx" height="260rpx" mode="aspectFill" :lazyLoad="false" :src="avatarSrc"></u-image>
        </view>
        <view class="info op-m-l-lg op-flex-1 zindex10 op-height-100">
          <CardTemplateInfo :callingCardInfo="callingCardInfo"></CardTemplateInfo>
        </view>
        <view class="right op-flex-xy-center op-flex-column op-m-r-10">
          <view class="qrcode">
            <u-image width="110rpx" height="110rpx" mode="aspectFill" :lazyLoad="false" :src="qrcodeSrc"></u-image>
          </view>
          <view style="width: 100%; height: 30rpx"></view>
        </view>
      </view>
    </view>
    <view class="content" :class="templateType" v-if="['template4'].includes(templateType)">
      <div class="bg" :style="{ background: `url(${imageConfig.bg1}) no-repeat` }"></div>
      <view class="op-flex-y-center op-flex-between zindex10 op-height-100">
        <view class="profile op-flex-y-center">
          <u-image width="260rpx" height="260rpx" mode="aspectFill" :lazyLoad="false" :src="avatarSrc"></u-image>
        </view>
        <view class="info op-m-l-lg op-flex-1 zindex10 op-height-100">
          <CardTemplateInfo :callingCardInfo="callingCardInfo"></CardTemplateInfo>
        </view>
        <view class="right op-flex-xy-center op-flex-column">
          <view class="qrcode">
            <u-image width="50rpx" height="50rpx" mode="aspectFill" :lazyLoad="false" :src="qrcodeSrc"></u-image>
          </view>
          <view style="width: 100%; height: 30rpx"></view>
        </view>
      </view>
    </view>
    <view class="content" :class="templateType" v-if="['template5', 'template6'].includes(templateType)">
      <image class="bg" :src="templateType === 'template5' ? imageConfig.bg1 : imageConfig.bg2" mode="scaleToFill" />
      <view class="op-flex-y-center op-flex-between zindex10 op-height-100">
        <view class="info op-m-l-lg op-flex-1 zindex10 op-height-100">
          <CardTemplateInfo :callingCardInfo="callingCardInfo"></CardTemplateInfo>
        </view>
        <view class="right op-flex-xy-center op-flex-column">
          <view class="profile">
            <u-image width="100rpx" height="100rpx" mode="aspectFill" shape="circle" :lazyLoad="false" :src="avatarSrc"></u-image>
          </view>
          <view class="qrcode">
            <u-image width="60rpx" height="60rpx" mode="aspectFill" :lazyLoad="false" :src="qrcodeSrc"></u-image>
          </view>
        </view>
      </view>
    </view>
    <view class="toggle-template op-flex-xy-center" v-if="showToggle" @click="$jumpTo('calling-card-template-list')">
      <sl-icon
        label="模板"
        labelPos="right"
        labelSize="24rpx"
        labelColor="#fff"
        name="jiantou_zuoyouqiehuan"
        color="#fff"
        size="18"
      ></sl-icon>
    </view>
  </view>
</template>

<script>
import { DEFAULT_HEAD, DEFAULT_QRCODE } from '@/utils/_var'
import { handlePath } from '@/utils/tools'
import env from '@/utils/env'

import CardTemplateInfo from '../card-template-info'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/calling-card`

export default {
  components: { CardTemplateInfo },
  props: {
    // 模板信息
    callingCardInfo: {
      type: Object,
      default: null
    },
    // 模板类型
    templateType: {
      type: String,
      default: 'template1'
    },
    // 是否展示切换按钮
    showToggle: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      defaultQrcode: DEFAULT_QRCODE,
      imageConfig: {
        bg1: `${imageOssPath}/bg1.png`, // 背景图1
        bg2: `${imageOssPath}/bg2.png` // 背景图2
      }
    }
  },
  computed: {
    // 头像
    avatarSrc() {
      let avatarSrc = this.defaultHead
      if (this.callingCardInfo?.avatar) {
        avatarSrc = handlePath(this.callingCardInfo?.avatar)
      }
      return avatarSrc
    },
    // 二维码
    qrcodeSrc() {
      let qrcodeSrc = this.defaultQrcode
      if (this.callingCardInfo?.qrcode) {
        qrcodeSrc = handlePath(this.callingCardInfo?.qrcode)
      }
      return qrcodeSrc
    }
  },
  methods: {}
}
</script>
<style lang="scss" scoped>
.calling-card__card-template {
  position: relative;
  .zindex10 {
    z-index: 10;
  }
  .toggle-template {
    position: absolute;
    right: 48rpx;
    bottom: 24rpx;
    width: 133rpx;
    height: 49rpx;
    background-color: rgba(0, 0, 0, 0.51);
    border-radius: 25rpx;
    margin-top: 30rpx;
    z-index: 12;
  }
  .qrcode {
    padding: 6rpx;
    background-color: #fff;
    z-index: 10;
    border: solid 1px #ededed;
  }
  .content {
    padding: 24rpx;
    margin: 0 24rpx;
    height: 207rpx;
    border-radius: 16rpx;
    box-shadow: 0px 17px 34rpx -21rpx rgba(0, 0, 0, 0.1);
    position: relative;
    overflow: hidden;
    &.template1,
    &.template2,
    &.template3,
    &.template4,
    &.template5,
    &.template6 {
      .bg {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 127rpx;
        background-size: 100% 100% !important;
      }
    }
    &.template1 {
      background-color: #91a7d1;
    }
    &.template2 {
      background: linear-gradient(131deg, #5479b2 0%, #422332 100%);
    }
    &.template3 {
      background: linear-gradient(to right, #3e5151, #decba4);
    }
    &.template4 {
      background: linear-gradient(to right, #0f0c29, #302b63, #24243e);
    }
    &.template5 {
      background: linear-gradient(to right, #654ea3, #eaafc8);
    }
    &.template6 {
      background: linear-gradient(303deg, #1b66ff 0%, #316dff 14%, #1449ff 100%);
    }
    &.template3 {
      padding: 24rpx;
      .profile {
        position: absolute;
        width: 258rpx;
        left: 0;
        top: 0;
        bottom: 0;
        mask: linear-gradient(280deg, transparent 50rpx, #fff 50rpx) left bottom;
        overflow: hidden;
      }
      .info {
        margin-left: 235rpx;
      }
    }
    &.template4 {
      padding: 24rpx;
      .profile {
        position: absolute;
        width: 258rpx;
        right: 0;
        top: 0;
        bottom: 0;
        mask: linear-gradient(-280deg, transparent 50rpx, #fff 50rpx) bottom left;
        overflow: hidden;
      }
      .qrcode {
        position: absolute;
        padding: 3rpx;
        right: 24rpx;
        bottom: 24rpx;
      }
    }
    &.template5,
    &.template6 {
      padding: 24rpx;
      .qrcode {
        padding: 4rpx;
        background-color: #fff;
        margin-top: 12rpx;
      }
    }
    &.template6 {
      .bg {
        height: 100%;
      }
    }
  }
}
</style>
