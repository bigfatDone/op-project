<template>
  <u-popup
    :show="showPrivacy"
    :closeOnClickOverlay="false"
    mode="center"
    :safeAreaInsetBottom="false"
    round="24rpx"
    :customStyle="{ width: '550rpx' }"
    :zIndex="29999"
  >
    <view class="content">
      <view class="title-panel op-m-x-base op-flex-xy-center">
        <div class="title-left"></div>
        <view class="title op-flex-1">{{ !refuse ? '隐私保护指引' : '温馨提示' }}</view>
        <div class="title-right"></div>
      </view>
      <view class="des op-m-t-lg" v-if="!refuse">
        感谢选择我们的小程序，我们非常重视您的个人信息安全和隐私保护。根据最新法律要求使用我们的产品前，请仔细阅读“
        <text class="link" @tap="openPrivacyContract">{{ privacyContractName }}</text>
        ”，以便我们向您提供更优质的服务！ 我们将尽全力保护您的个人信息及合法权益，感谢您的信任！
      </view>
      <view class="des op-m-t-lg" v-else>
        根据微信小程序官方规定，拒绝隐私保护指引，我们将无法提供包括但不限于
        <text class="link">一键登录、下载图片、复制黏贴文本、根据定位获取区域服务</text>
        等优质服务，请谨慎操作，谢谢。
      </view>
      <view class="btns">
        <button
          id="agree-btn"
          class="agree"
          open-type="agreePrivacyAuthorization"
          @agreeprivacyauthorization="handleAgreePrivacyAuthorization"
        >
          {{ refuse ? '同意隐私保护指引' : '同意' }}
        </button>
        <view v-if="!refuse" class="reject" @tap="refuse = true">拒绝</view>
        <view v-else class="reject" @tap="exitMiniProgram">确定拒绝</view>
      </view>
    </view>
  </u-popup>
</template>

<script>
export default {
  name: 'PrivacyPopup',
  props: {
    position: {
      type: String,
      default: 'center'
    }
  },
  data() {
    return {
      privacyContractName: '',
      showPrivacy: false,
      isRead: false,
      refuse: false,
      resolvePrivacyAuthorization: null
    }
  },
  mounted() {
    if (wx.onNeedPrivacyAuthorization) {
      wx.onNeedPrivacyAuthorization((resolve) => {
        this.resolvePrivacyAuthorization = resolve
      })
    }

    if (wx.getPrivacySetting) {
      wx.getPrivacySetting({
        success: (res) => {
          if (res.needAuthorization) {
            this.privacyContractName = res.privacyContractName
            this.showPrivacy = true
          }
        }
      })
    }
  },

  methods: {
    openPrivacyContract() {
      wx.openPrivacyContract({
        success: () => {
          this.isRead = true
          this.$emit('read')
        },
        fail: () => {
          uni.showToast({
            title: '遇到错误',
            icon: 'error'
          })
        }
      })
    },
    exitMiniProgram() {
      // wx.exitMiniProgram()
      this.showPrivacy = false
    },
    handleAgreePrivacyAuthorization() {
      this.showPrivacy = false
      if (typeof this.resolvePrivacyAuthorization === 'function') {
        this.resolvePrivacyAuthorization({
          buttonId: 'agree-btn',
          event: 'agree'
        })
        this.$emit('agree')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.content {
  width: 550rpx;
  // height: 688rpx;
  background-image: linear-gradient(180deg, #ffffff 0%, #d2dfff 100%);
  border-radius: 24rpx;
}
.content .title-panel {
  padding: 50rpx 75rpx 0;
}
.title-panel .title-left {
  width: 72rpx;
  height: 2rpx;
  background-image: linear-gradient(90deg, #ffffff 0%, #9db8ff 100%);
}
.title-panel .title-right {
  width: 72rpx;
  height: 2rpx;
  background-image: linear-gradient(270deg, #ffffff 0%, #9db8ff 100%);
}

.title-panel .title {
  height: 50rpx;
  font-family: PingFangSC-SNaNpxibold;
  font-weight: 600;
  font-size: 36rpx;
  color: #000000;
  text-align: center;
}

.content .des {
  color: #000000;
  font-size: 24rpx;
  font-family: PingFangSC;
  font-weight: 400;
  line-height: 46rpx;
  letter-spacing: 0;
  text-align: left;
  padding: 0 58rpx;
}

.content .des .link {
  color: #da1400;
}

.btns {
  padding: 50rpx 0;
  font-family: PingFangSC-Regular;
  font-weight: 400;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.btns .agree {
  width: 458rpx;
  background: #4378ff;
  border-radius: 45rpx;
  line-height: 90rpx;
  font-size: 32rpx;
  color: #ffffff;
}
.btns .reject {
  margin-top: 22rpx;
  line-height: 40rpx;
  font-size: 28rpx;
  color: #648df6;
}
</style>
