<template>
  <view class="language-detail">
    <view class="language-detail-header">
      <view class="language-detail-header-title">{{ language.title || '' }}</view>
      <view class="language-detail-header-right">
        <sl-icon name="dianzan" color="#666" size="24rpx"></sl-icon>
        <view class="right-text">{{ language.praiseCount }}</view>
      </view>
    </view>
    <view class="language-detail-line"></view>
    <view class="language-detail-content">{{ language.content || '' }}</view>
    <view class="language-detail-footer">
      <view class="language-detail-footer-btn" @click="praise">
        <sl-icon :name="isPraise ? 'yidianzan' : 'dianzan'" color="#fff" size="32rpx"></sl-icon>
        <view class="btn-text">{{ isPraise ? '已' : '' }}点赞</view>
      </view>
      <view class="language-detail-footer-btn" @click="copy">
        <sl-icon name="fuzhi1" color="#fff" size="32rpx"></sl-icon>
        <view class="btn-text">复制</view>
      </view>
    </view>
  </view>
</template>

<script>
import env from '@/utils/env'
export default {
  data() {
    return {
      language: {}
    }
  },
  computed: {
    isPraise() {
      return this.language.actionTypes.includes('praise')
    }
  },
  mounted() {
    this.language = uni.getStorageSync('SalesLanguage')
  },
  destroyed() {
    uni.removeStorageSync('SalesLanguage')
  },
  methods: {
    async praise() {
      let api = 'business/saveBehavior'
      if (this.isPraise) {
        api = 'business/cancelBehavior'
      }
      const { status, message } = await this.$http(api, {
        businessType: 'case_template_sales_language',
        appType: 'B',
        appCode: env.appCode,
        subAppCode: env.subAppCode,
        businessId: this.language.id,
        actionType: 'praise'
      })
      if (!status) {
        this.$Toast(message || '操作失败')
        return
      }
      if (this.isPraise) {
        this.language.praiseCount -= 1
        this.language.actionTypes = []
      } else {
        this.language.praiseCount += 1
        this.language.actionTypes = ['praise']
      }
    },
    copy() {
      this.$copyText(this.language?.content)
    }
  }
}
</script>
<style>
page {
  background-color: #ffffff;
}
</style>
<style lang="scss" scoped>
.language-detail {
  height: 100vh;
  display: flex;
  flex-direction: column;
  .language-detail-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 42rpx 34rpx 24rpx;
    .language-detail-header-title {
      font-weight: 600;
      font-size: 36rpx;
      color: #333333;
    }
    .language-detail-header-right {
      display: flex;
      align-items: center;
      .right-text {
        margin-left: 10rpx;
        font-weight: 400;
        font-size: 24rpx;
        color: #666;
      }
    }
  }
  .language-detail-line {
    margin: 0 38rpx 24rpx;
    box-sizing: border-box;
    height: 1rpx;
    background: #d8d8d8;
  }
  .language-detail-content {
    flex: 1;
    overflow-y: scroll;
    padding: 0 38rpx;
    box-sizing: border-box;
    font-weight: 400;
    font-size: 26rpx;
    color: #333333;
    line-height: 42rpx;
  }
  .language-detail-footer {
    height: 165rpx;
    padding: 16rpx 24rpx;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    .language-detail-footer-btn {
      width: 336rpx;
      height: 80rpx;
      background: #4378ff;
      border-radius: 40rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 400;
      font-size: 30rpx;
      color: #ffffff;
      .btn-text {
        margin-left: 8rpx;
      }
    }
  }
}
</style>
