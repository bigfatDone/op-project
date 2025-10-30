<template>
  <view class="state-subsidy">
    <view class="state-subsidy__bg">
      <sl-image-custom
        width="100%"
        mode="widthFix"
        bgColor="transparent"
        :src="handlePath(activityImage, 1300)"
        :showError="false"
        :showLoading="false"
        :lazyLoad="false"
      ></sl-image-custom>
    </view>
    <div class="state-subsidy__box">
      <div class="state-subsidy__content">
        <slot></slot>
      </div>
    </div>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools'
import env from '@/utils/env'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images`

export default {
  props: {
    activityImage: {
      type: String,
      default: ''
    },
    contentBg: {
      type: String,
      default: '#fff'
    }
  },
  data() {
    return {
      bgUrl: `${imageOssPath}/pages-business/zhengfubutie/bg.jpg?v=1`
    }
  },
  methods: {
    handlePath
  }
}
</script>
<style lang="scss" scoped>
.state-subsidy {
  .state-subsidy__bg {
    position: absolute;
    left: 0;
    right: 0;
    z-index: 1;
  }
  .state-subsidy__box {
    padding: 343rpx 24rpx 37rpx;
    height: 100%;
    box-sizing: border-box;
    display: flex;
    flex-flow: column;
    z-index: 2;
    position: relative;
  }
  .state-subsidy__content {
    flex: 1;
    overflow: hidden;
  }
}
</style>
