<template>
  <div class="production-panel">
    <div class="banner-title" v-if="showTitle">
      <image class="bg" :src="bgImage"></image>
      <div class="txt">{{ title }}</div>
    </div>
    <slot></slot>
  </div>
</template>
<script>
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-price-package`
const bgImage = `${imageOssPath}/shoppingcar-big-bg.jpg`
export default {
  props: {
    title: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      bgImage
    }
  },
  computed: {
    showTitle() {
      // 套餐标配是第一个，连同上方详细配置一起显示，不显示标题。
      return this.title && this.title !== '套餐标配'
    }
  }
}
</script>
<style scoped lang="scss">
.production-panel {
  padding-bottom: 24rpx;
  .banner-title {
    position: relative;
    width: 750rpx;
    height: 163rpx;
    .bg {
      position: absolute;
      width: 100%;
      height: 100%;
    }
    .txt {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      font-size: 72rpx;
      line-height: 1em;
      font-weight: bolder;
      color: #ffffff;
    }
  }
}
</style>
