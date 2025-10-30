<template>
  <view class="calling-card__card-view">
    <view class="introduce">
      <view class="op-flex op-m-b-30">
        <view class="introduce-profile">
          <u-image width="120rpx" height="120rpx" mode="aspectFill" shape="circle" :lazyLoad="false" :src="avatarSrc"></u-image>
        </view>
        <view class="op-flex-1">
          <view class="introduce-name op-flex op-flex-items-center">
            <text class="op-flex-1">{{ callingCardInfo.name || '请填写姓名' }}</text>
            <view class="edit-btn">
              <u-button
                v-if="!isView"
                color="linear-gradient(90deg, #3789FF 0%, #114FEE 100%)"
                shape="circle"
                size="small"
                @click="toEditPage"
              >
                <text style="color: #fff">编辑</text>
              </u-button>
            </view>
          </view>
          <view class="introduce-position">{{ callingCardInfo.position || '请填写岗位' }}</view>
        </view>
      </view>
      <view class="op-flex op-m-b-30">
        <view class="op-flex-1">
          <u-button type="primary" shape="circle" size="small" color="#48474E" :customStyle="btnCustomStyle" @click="handlePhoneCall">
            <sl-icon name="dianhua" color="#fff" size="20"></sl-icon>
            <text class="op-m-l-10 font-30" style="color: #fff">联系TA</text>
          </u-button>
        </view>
        <view class="op-flex-1 op-m-l-20">
          <u-button type="primary" shape="circle" size="small" color="#48474E" :customStyle="btnCustomStyle" @click="handleWeChat">
            <sl-icon name="fenxiang3" color="#fff" size="20"></sl-icon>
            <text class="op-m-l-10 font-30" style="color: #fff">添加微信</text>
          </u-button>
        </view>
      </view>
    </view>
    <view class="info op-m-t-40">
      <view class="op-flex op-flex-between op-m-b-30">
        <view class="op-flex-y-center">
          <sl-icon name="shoujihao1" color="#333" size="16"></sl-icon>
          <text class="info-name">电话</text>
        </view>
        <view>{{ callingCardInfo.mobile || '暂无手机号' }}</view>
      </view>
      <view class="op-flex op-flex-between op-m-b-30">
        <view class="op-flex-y-center">
          <sl-icon name="tongshangchangdaidan" color="#333" size="16"></sl-icon>
          <text class="info-name">商城名称</text>
        </view>
        <view>{{ callingCardInfo.orgName }}</view>
      </view>
      <view class="op-flex op-flex-between op-m-b-30">
        <view class="op-flex-y-center">
          <sl-icon name="dizhi1" color="#333" size="16"></sl-icon>
          <text class="info-name">门店地址</text>
        </view>
        <view>{{ callingCardInfo.address }}</view>
      </view>

      <view class="op-flex">
        <view class="info-card info-card-year op-flex-1" :style="{ 'background-image': `url(${imageConfig.calendar})` }">
          <view>
            <text class="info-card-num">{{ callingCardInfo.serviceLength || 0 }}</text>
            年
          </view>
          从业年限
        </view>
        <view class="info-card info-card-customer op-flex-1" :style="{ 'background-image': `url(${imageConfig.customer})` }">
          <view>
            <text class="info-card-num">{{ callingCardInfo.customerNum || 0 }}</text>
            户
          </view>
          服务客户
        </view>
      </view>
    </view>

    <u-popup
      :show="weChatPopupShow"
      mode="center"
      closeable
      @close="
        () => {
          weChatPopupShow = false
        }
      "
    >
      <view class="wechat-popup">
        <view class="head">
          <u-image width="100rpx" height="100rpx" mode="aspectFill" shape="circle" :lazyLoad="false" :src="avatarSrc"></u-image>
        </view>
        <view class="qrcode op-m-t-lg">
          <u-image width="300rpx" height="300rpx" mode="aspectFill" :lazyLoad="false" :src="qrcodeSrc"></u-image>
        </view>
        <view class="tips op-m-t-lg">长按识别二维码</view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { DEFAULT_HEAD, DEFAULT_QRCODE } from '@/utils/_var'
import { handlePath } from '@/utils/tools'
import env from '@/utils/env'
import { makePhoneCall } from '@/utils/uniapi'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/calling-card`

export default {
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
    },
    isView: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      defaultQrcode: DEFAULT_QRCODE,
      imageConfig: {
        calendar: `${imageOssPath}/calendar.png?t=1`, // 背景图1
        customer: `${imageOssPath}/customer.png?t=1`, // 背景图2
        qrcode: `${imageOssPath}/qrcode.png?t=1` // 二维码
      },
      btnCustomStyle: {
        height: '70rpx'
      },
      // 微信二维码是否展示
      weChatPopupShow: false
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
  methods: {
    // 拨打电话
    handlePhoneCall() {
      const mobile = this.callingCardInfo?.mobile
      if (!mobile) {
        return
      }
      makePhoneCall(mobile)
    },
    // 添加微信
    handleWeChat() {
      this.weChatPopupShow = true
    },
    toEditPage() {
      this.$jumpTo('calling-card')
    }
  }
}
</script>
<style lang="scss" scoped>
.calling-card__card-view {
  position: relative;
  margin-top: 14rpx;
  padding: 0 24rpx 24rpx;
  .introduce {
    padding: 0 12rpx;
    &-profile {
      margin-right: 24rpx;
    }
    &-name {
      margin-bottom: 14rpx;
      font-size: 40rpx;
      color: #f1c598;
    }
    &-position {
      font-size: 24rpx;
      color: #fff;
      opacity: 0.8;
    }
  }
  .info {
    padding: 36rpx;
    color: #333;
    font-size: 26rpx;
    border-radius: 16px;
    background: #fff;
    &-name {
      margin-left: 26rpx;
      width: 140rpx;
      font-weight: bold;
    }
    &-card {
      height: 160rpx;
      display: flex;
      flex-direction: column;
      justify-content: center;
      font-size: 30rpx;
      text-align: center;
      border-radius: 8px;
      background-size: 92rpx 85rpx;
      background-repeat: no-repeat;
      background-position: bottom right;
      &-year {
        margin-right: 24rpx;
        background-color: #eef4ff;
      }
      &-customer {
        background-color: #ffeeee;
      }
      &-num {
        font-size: 42rpx;
        font-weight: bold;
      }
    }
  }
  .wechat-popup {
    position: relative;
    padding: 75rpx 48rpx 24rpx;
    .head {
      position: absolute;
      top: -50rpx;
      left: 50%;
      transform: translateX(-50%);
      border: 1px solid #f2f2f2;
      border-radius: 100%;
    }
    .qrcode {
      border-radius: 6rpx;
      border: 1px solid #f2f2f2;
    }
    .tips {
      font-size: 20rpx;
      font-weight: 400;
      color: #666666;
      margin-top: 24rpx;
      text-align: center;
    }
  }
  .font-30 {
    font-size: 30rpx;
  }
}
</style>
