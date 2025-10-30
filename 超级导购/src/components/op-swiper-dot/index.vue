<template>
  <view class="op-swiper-dot op-flex-xy-center">
    <view :class="['op-swiper-dot-item', current == index ? 'active' : '', mode]" v-for="(item, index) in list" :key="index"></view>
  </view>
</template>
<script>
/**
 * swiper 指示器小程序、H5表现不统一 故添加一个简单组件
 * swiper 指示器自定义简单组件
 */
export default {
  props: {
    list: {
      type: Array,
      default: () => []
    },
    current: {
      type: Number,
      default: 0
    },
    // 指示点样式
    // mode: dot rect
    mode: {
      type: String,
      default: 'rect'
    },
    // 背景颜色
    bgColor: {
      type: String,
      default: '#4367ff'
    }
  },
  data() {
    return {}
  }
}
</script>
<style lang="scss" scoped>
.op-swiper-dot {
  &-item {
    height: 10rpx;
    background-color: #dcdad8;
    margin: 0 6rpx;
    box-sizing: border-box;
    position: relative;
    overflow: hidden;
    &.dot {
      width: 10rpx;
      border-radius: 10rpx;
      &.active {
        background-color: #4367ff;
      }
    }
    &.rect {
      margin: 0;
      width: 25rpx;
      &:first-child {
        border-top-left-radius: 10rpx;
        border-bottom-left-radius: 10rpx;
      }
      &:last-child {
        border-top-right-radius: 10rpx;
        border-bottom-right-radius: 10rpx;
      }
      &.active {
        &::after {
          content: '';
          position: absolute;
          background-color: #4367ff;
          border-radius: 10rpx;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
        }
      }
    }
  }
}
</style>
