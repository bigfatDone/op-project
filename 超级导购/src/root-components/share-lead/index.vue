<template>
  <u-overlay :show="value" @click="$emit('input', false)" :duration="200">
    <view class="share-lead-container">
      <image class="share-lead-logo" :src="shareLeadImage" mode="heightFit"></image>
    </view>
  </u-overlay>
</template>

<script>
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/common`
export default {
  props: {
    value: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      // 蒙版引导图
      shareLeadImage: `${imageOssPath}/share-lead.png`
    }
  }
}
</script>
<style lang="scss" scoped>
.share-lead-container {
  position: relative;
  .share-lead-logo {
    position: absolute;
    height: 700rpx;
    top: 0;
    right: 80rpx;
  }
}
</style>
