<template>
  <view class="pages-mine">
    <view class="pages-mine__card">
      <view class="card-group op-flex op-flex-between" @click="toAccountWriteOff">
        <view class="title">注销账号</view>
        <view class="text1 op-flex-y-center">
          注销后无法恢复，请谨慎操作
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
    // 账号注销
    toAccountWriteOff() {
      // mcs目录：超级导购 - 协议与说明
      // 文章：注销账号
      const _articleIds = {
        UAT: '1013172073269059584',
        PRO: '1015301022544179210'
      }
      this.$jumpTo({ url: '/pages-my/my-info/accountWriteOff', params: { articleId: _articleIds[env.nodeEnvType] } })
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
      .text1 {
        font-weight: 400;
        font-size: 28rpx;
        color: #999999;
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
