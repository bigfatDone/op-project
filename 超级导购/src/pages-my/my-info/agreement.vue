<template>
  <view class="pages-mine">
    <view class="pages-mine__card">
      <view class="card-group op-flex op-flex-between" @click="toUserAgreement">
        <view class="title">用户协议</view>
        <view class="text op-flex-y-center">
          <i class="iconfont icon-xiangyoujiantou text-right-icon" />
        </view>
      </view>
      <u-line></u-line>
      <view class="card-group op-flex op-flex-between" @click="toPrivacyPolicy">
        <view class="title">隐私政策</view>
        <view class="text op-flex-y-center">
          <i class="iconfont icon-xiangyoujiantou text-right-icon" />
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import env from '@/utils/env'
export default {
  data() {
    return {}
  },
  methods: {
    // 用户协议
    toUserAgreement() {
      // mcs目录：超级导购 - 协议与说明
      // 文章：用户协议
      const _articleIds = {
        UAT: '1013172073269059585',
        PRO: '1015301022544179211'
      }
      this.$jumpTo({ url: '/pages-common/mcs-detail/index', params: { articleId: _articleIds[env.nodeEnvType] } })
    },
    // 隐私政策
    toPrivacyPolicy() {
      // mcs目录：超级导购 - 协议与说明
      // 文章：隐私政策
      const _articleIds = {
        UAT: '1013172073264865282',
        PRO: '1015301022544179209'
      }
      this.$jumpTo({ url: '/pages-common/mcs-detail/index', params: { articleId: _articleIds[env.nodeEnvType] } })
    }
  }
}
</script>

<style lang="scss" scoped>
.pages-mine {
  padding: 24rpx;
  padding-bottom: calc(174rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(174rpx + env(safe-area-inset-bottom));
  .pages-mine__card {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 0 36rpx;
    .card-group {
      padding: 30rpx 0;
      .title {
        font-weight: 400;
        font-size: 30rpx;
        color: #333333;
        min-width: 200rpx;
      }
      .text {
        font-weight: 400;
        font-size: 30rpx;
        color: #666666;
      }
      .text-right-icon {
        color: #666;
        font-size: 18rpx;
        font-weight: bold;
        margin-left: 15rpx;
      }
    }
  }
}
</style>
