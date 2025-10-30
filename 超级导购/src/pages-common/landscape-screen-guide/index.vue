<template>
  <view class="pages-common__landscape-screen-guide">
    <sl-image-custom width="100%" :src="imageConfig.bg1" mode="widthFix"></sl-image-custom>
    <sl-image-custom width="100%" :src="imageConfig.bg2" mode="widthFix"></sl-image-custom>
    <sl-image-custom width="100%" :src="imageConfig.bg3" mode="widthFix"></sl-image-custom>
  </view>
</template>

<script>
import env from '@/utils/env'

const imageOssPath = `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/common/screen-guide`
const imageConfig = {
  bg1: `${imageOssPath}/bg1.jpg`,
  bg2: `${imageOssPath}/bg2.jpg`,
  bg3: `${imageOssPath}/bg3.jpg`
}
export default {
  data() {
    return {
      imageConfig
    }
  },
  methods: {}
}
</script>

<style lang="scss" scoped>
.pages-common__landscape-screen-guide {
  color: #333;
}
</style>
