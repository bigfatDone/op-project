<template>
  <view class="float-button" @click="goToMyWorks">
    <sl-image-custom
      width="102rpx"
      height="102rpx"
      src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/my.png"
      bgColor="transparent"
    ></sl-image-custom>
  </view>
</template>

<script>
export default {
  props: {
    drawType: {
      type: String,
      default: 'draw_blank'
    }
  },
  data() {
    return {
      src: '/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/my.png'
    }
  },
  methods: {
    goToMyWorks() {
      this.$jumpTo({ name: 'ai-drawing-works-list', params: { drawType: this.drawType } })
    }
  }
}
</script>

<style lang="scss" scoped>
/* 悬浮按钮样式 */
.float-button {
  position: fixed;
  right: 10rpx;
  bottom: 120rpx;
  width: 102rpx;
  height: 102rpx;
  border-radius: 50%;
  z-index: 999;
}

.float-button-text {
  color: #fff;
  font-size: 28rpx;
  font-weight: bold;
  text-align: center;
}
</style>
