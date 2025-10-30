<script>
import { handlePath } from '@/utils/tools'
import env from '@/utils/env'

export default {
  name: 'BusinessConfigCard',
  props: {
    item: {
      type: Object,
      required: true,
      default: () => ({})
    }
  },
  data() {
    return {
      bg: `${env.ossUrl}/SPIAMP001/images/customer/vip-service-confirm.jpg`
    }
  },
  computed: {
    imgUrls() {
      const attachments = this.item.attachments
      if (!attachments) {
        return []
      }
      if (this.item && attachments && typeof attachments === 'string') {
        return [attachments]
      }
      const _attachment = attachments || []
      if (Array.isArray(_attachment)) {
        return _attachment.map((item) => handlePath(item.path || item.ossKey))
      }
      return [handlePath(_attachment.path || _attachment.ossKey)]
    }
  }
}
</script>

<template>
  <view class="card" :style="{ backgroundImage: `url(${bg})` }">
    <view class="card-title">{{ item.title || '' }}</view>
    <swiper style="width: 500rpx; height: 500rpx" :indicator-dots="imgUrls && imgUrls.length > 1" autoplay>
      <swiper-item v-for="(item, index) in imgUrls" style="width: 500rpx; height: 500rpx" :key="index">
        <view class="cover-image">
          <image :src="item" mode="widthFix" style="width: 100%; height: 100%"></image>
        </view>
      </swiper-item>
    </swiper>
    <view class="card-desc">{{ item.remark || '' }}</view>
    <view class="agree-btn">{{ item.buttonName || '确认' }}</view>
    <view class="agree-box">
      <u-checkbox size="small" shape="circle"></u-checkbox>
      <view class="agree-text">
        我已阅读并同意
        <span>《用户报备协议》</span>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
:root {
  --color-primary: #4378ff;
  --color-membership-primary: #ff853f;
}
.card {
  width: 630rpx;
  height: calc(1180rpx - 22rpx);
  background-size: 100%;
  background-repeat: no-repeat;
  background-position: center;
  border-radius: 12rpx;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.card-title {
  font-weight: 900;
  color: #00288f;
  text-align: center;
  word-break: break-all;
  margin-top: 90rpx;
  padding: 0 68rpx;
  box-sizing: border-box;
  font-size: 36rpx;
  width: 100%;
  margin-bottom: 146rpx;
  max-height: 140rpx;
  overflow: hidden;
}
.cover-image {
  height: 100%;
  width: 100%;
  border-radius: 12rpx;
  overflow: auto;
  background-color: #ffffff;
}
.card-desc {
  width: 406rpx;
  min-height: 60rpx;
  font-weight: 400;
  font-size: 22rpx;
  color: #333333;
  letter-spacing: 0;
  word-break: break-all;
  margin-top: 16rpx;
}
.card-content {
  margin-top: auto;
  padding: 20rpx;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.agree-btn {
  width: 500rpx;
  height: 70rpx;
  line-height: 70rpx;
  border-radius: 38rpx;
  background-color: var(--color-primary);
  font-weight: 400;
  font-size: 24rpx;
  text-align: center;
  color: #ffffff;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin-top: 24rpx;
  margin-bottom: 24rpx;
}
.agree-box {
  display: flex;
  align-items: center;
  margin-bottom: 48rpx;
}
.agree-text {
  font-size: 18rpx;
  color: #666666;
  margin-left: 10rpx;
  span {
    color: var(--color-primary);
  }
}
</style>
