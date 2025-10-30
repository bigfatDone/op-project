<template>
  <view class="customer_shoppers-card op-flex op-flex-between" @click="$jumpTo('calling-card')">
    <view class="op-flex op-flex-between op-flex-y-center">
      <view>
        <view class="avatar">
          <u-image width="90rpx" height="90rpx" mode="aspectFill" shape="circle" :lazyLoad="false" :src="avatarSrc"></u-image>
        </view>
        <view class="referral" v-if="integral.referral">推荐官</view>
      </view>
      <view class="op-m-l-lg">
        <view class="op-flex-y-center">
          <view class="name">{{ userInfo.name }}</view>
          <view class="postion op-nowrap">
            {{ positions || '-' }}
            <view class="medal">
              <u-image width="18rpx" height="22rpx" mode="aspectFill" shape="circle" :lazyLoad="false" :src="medalImg"></u-image>
            </view>
          </view>
        </view>
        <view class="integral-container">
          <view class="integral" @click.stop="jumpToIntegral(0)">
            <u-image width="30rpx" height="30rpx" :lazyLoad="false" :src="integralIcon"></u-image>
            <text class="text">{{ integral.score }}积分</text>
          </view>
          <view class="tips" @click.stop="jumpToIntegral(1)">
            <u-icon name="question-circle" color="#666" size="26rpx"></u-icon>
            <text class="text">获取和兑换</text>
          </view>
        </view>
        <!-- <view class="level op-flex">
          <view v-for="item in [1, 2, 3, 4, 5]" :key="item" class="level-item">
            <sl-icon name="xingxing" color="#fff" size="24rpx" :customStyle="levelStyle"></sl-icon>
          </view>
        </view> -->
      </view>
    </view>
    <view class="op-flex op-flex-between op-flex-y-center">
      <view v-if="callingCardInfo.customerNum">
        <view class="supplement-num">{{ callingCardInfo.customerNum || '-' }}</view>
        <view class="supplement-name">服务客户数</view>
      </view>
      <view class="op-m-l-lg" v-if="callingCardInfo.serviceLength">
        <view class="supplement-num">{{ callingCardInfo.serviceLength || '-' }}</view>
        <view class="supplement-name">服务年限</view>
      </view>
    </view>
    <view class="right-menu op-flex-xy-center">
      <view class="right-menu-item op-flex-xy-center" @click.native.stop="shareUserCenter()">
        <sl-icon name="fenxiang4" color="#E6AF65" size="12"></sl-icon>
      </view>
      <!-- <view class="right-menu-item op-flex-xy-center" style="margin-left: 8rpx" @click="$jumpTo('calling-card')">
        <sl-icon name="jinru" color="#E6AF65" size="12"></sl-icon>
      </view> -->
    </view>
  </view>
</template>

<script>
import { handlePath, objectToQuery, handleShareCommonData } from '@/utils/tools'
import { DEFAULT_HEAD, OP_UC_MP_APPID, INTEGRAL_ICON } from '@/utils/_var'
import { mapGetters } from 'vuex'
import env from '@/utils/env'

// 奖牌图片
const medalImg = `${env.ossUrl}/MTDS/sale-tool-frontend/images/customer/medal.png`

export default {
  props: {
    integral: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      medalImg,
      defaultHead: DEFAULT_HEAD,
      integralIcon: INTEGRAL_ICON,
      callingCardInfo: {
        tmplType: 'template1', // 模板类型
        name: '',
        mobile: '',
        tel: '',
        position: '',
        address: '',
        introduction: '',
        avatar: '',
        qrcodeType: 'WECHAT',
        qrcode: '',
        wxworkQrcode: '',
        cases: [],
        articles: [],
        customerNum: '',
        serviceLength: ''
      },
      levelStyle: {
        background: '-webkit-linear-gradient(45deg, #FAD97E 0%, #F19927 100%)',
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
    ...mapGetters(['userInfo']),
    positions() {
      if (this.userInfo?.positionTypeName) {
        return this.userInfo.positionTypeName
      }
      const positions = this.userInfo?.positionList || []
      return positions.length ? positions[0].name : ''
    },
    // 头像
    avatarSrc() {
      let avatarSrc = this.defaultHead
      if (this.callingCardInfo?.avatar) {
        avatarSrc = handlePath(this.callingCardInfo?.avatar)
      }
      return avatarSrc
    },
    // 分享带的参数。
    shareData() {
      return {
        shareType: 'callingCard',
        mtdsUserId: this?.userInfo?.id,
        saleOrgId: this?.userInfo?.orgId,
        title: this.callingCardInfo?.name ? `${this.callingCardInfo?.name}的名片信息` : '分享名片'
      }
    }
  },
  mounted() {
    this.getBizcard()
  },
  methods: {
    // 获取名片信息
    async getBizcard() {
      const { status, data, message } = await this.$http('callingCard/getBizcard', {}, { loading: false })
      if (!status) {
        uni.showToast({ title: message || '名片信息获取失败', icon: 'none' })
        return
      }
      if (data) {
        Object.keys(this.callingCardInfo).forEach((item) => {
          this.callingCardInfo[item] = data[item]
        })
      }
    },
    // 去个人中心分享
    shareUserCenter() {
      const extraData = handleShareCommonData(this.shareData)
      const sharePath = '/pages/saleTool/pages-calling-card/calling-card-preview/index'

      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c小程序分享 sharePage： ${sharePath}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${objectToQuery(extraData)}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${JSON.stringify(extraData)}`, consoleStyle)

      uni.navigateToMiniProgram({
        appId: OP_UC_MP_APPID,
        path: sharePath,
        extraData,
        envVersion: env.envVersion, // develop:开发版/trial:体验版/release:正式版
        success: () => {
          this.shareShow = false
          this.$emit('confirm')
        },
        fail: () => {},
        complete: () => {}
      })
    },
    jumpToIntegral(tab) {
      this.$jumpTo({
        name: 'integral-get-use',
        params: {
          tab
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.customer_shoppers-card {
  padding: 24rpx;
  background: linear-gradient(177deg, #fff6d6 0%, #fffef8 100%);
  box-shadow: 0px 2px 4px 0px #efece3;
  border-radius: 16px 16px 0px 0px;
  color: #333;
  position: relative;
  .avatar {
    border: 4rpx solid #fff;
    border-radius: 999rpx;
    overflow: hidden;
  }
  .referral {
    width: 100rpx;
    height: 36rpx;
    margin: 0 auto;
    background: #49d2b4;
    border-radius: 18rpx;
    font-size: 24rpx;
    font-weight: 400;
    color: #ffffff;
    line-height: 36rpx;
    text-align: center;
    transform: translateY(-8rpx);
  }
  .name {
    font-size: 36rpx;
    font-weight: 500;
    color: #333;
    line-height: 50rpx;
  }
  .postion {
    height: 32rpx;
    line-height: 32rpx;
    margin-left: 16rpx;
    padding: 0 10rpx 0 26rpx;
    background-color: #e6af65;
    border-radius: 999rpx;
    font-size: 22rpx;
    color: #fff;
    text-align: center;
    position: relative;
    overflow: hidden;
    max-width: 6em;
    &::after {
      content: '';
      position: absolute;
      right: 10rpx;
      top: -30rpx;
      bottom: -30rpx;
      width: 15rpx;
      transform: rotate(30deg);
      background: rgba($color: #fff, $alpha: 0.26);
    }
    &::before {
      content: '';
      position: absolute;
      right: 45rpx;
      top: -30rpx;
      bottom: -30rpx;
      width: 15rpx;
      transform: rotate(30deg);
      background: rgba($color: #fff, $alpha: 0.26);
    }
  }
  .integral-container {
    margin-top: 8rpx;
    display: flex;
    align-items: center;
    .integral {
      display: flex;
      align-items: center;
      margin-right: 28rpx;
      .text {
        font-size: 32rpx;
        color: #e48730;
        font-weight: 500;
        margin-left: 8rpx;
      }
    }
    .tips {
      display: flex;
      align-items: center;
      .text {
        font-size: 24rpx;
        color: #666;
        margin-left: 8rpx;
      }
    }
  }
  .medal {
    position: absolute;
    left: 4rpx;
    top: 0;
  }
  .level {
    margin-top: 7rpx;
    .level-item {
      margin-right: 8rpx;
    }
  }
  .supplement-num {
    font-size: 30rpx;
    font-weight: 600;
    color: #ca944a;
    line-height: 42rpx;
    text-align: center;
  }
  .supplement-name {
    font-size: 22rpx;
    font-weight: 400;
    color: #666;
    line-height: 30rpx;
    text-align: center;
  }
  .right-menu {
    position: absolute;
    right: 20rpx;
    top: -10rpx;
    .right-menu-item {
      width: 55rpx;
      height: 55rpx;
      border-radius: 999rpx;
      overflow: hidden;
      background-color: #fffef8;
    }
  }
}
</style>
