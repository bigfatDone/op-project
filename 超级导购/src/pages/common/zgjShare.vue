<template>
  <view class="main-wrap">
    <view class="describe-text">点击后打开“欧派装管家工程端”小程序分享</view>
    <view class="jump-button" @tap="jump">点击跳转分享</view>
  </view>
</template>

<script>
import env from '@/utils/env'
export default {
  data() {
    return {
      path: null,
      appId: 'wxc43593a7ea86328f'
    }
  },
  methods: {
    jump() {
      uni.navigateToMiniProgram({
        appId: this.appId,
        path: this.path,
        envVersion: env.envVersion,
        success: () => {},
        fail: () => {},
        complete: () => {}
      })
    }
  },
  onLoad(query) {
    if (query.page) {
      this.path = `pages/common/index?page=${query.page}`
      console.log(this.path)
    }
  }
}
</script>
<style lang="scss" scoped>
.main-wrap {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-flow: column;
  .describe-text {
    padding: 40rpx;
    text-align: center;
    font-size: 28rpx;
    color: #333;
  }
  .jump-button {
    background: linear-gradient(315deg, #5887ff 0%, #275de9 100%);
    color: #ffffff;
    padding: 0 80rpx;
    font-size: 28rpx;
    line-height: 70rpx;
    border-radius: 40rpx;
  }
}
</style>
