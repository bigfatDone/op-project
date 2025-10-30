<template>
  <view class="menu-permission-card op-flex op-flex-column" :style="customStyle">
    <!-- 头部插槽 -->
    <view class="head">
      <slot name="head"></slot>
    </view>
    <!-- 内容部分 -->
    <view class="content op-height-100 op-flex">
      <!-- 左边分类 -->
      <view class="content-left op-height-100">
        <scroll-view scroll-y="true" class="op-height-100">
          <slot name="content-left"></slot>
        </scroll-view>
      </view>
      <view class="content-right op-height-100 op-flex-1">
        <slot name="content-right"></slot>
      </view>
    </view>
  </view>
</template>
<script>
export default {
  props: {
    customStyle: {
      type: String,
      default: ''
    }
  },
  data() {
    return {}
  },
  methods: {}
}
</script>

<style lang="scss" scoped>
.menu-permission-card {
  height: 100vh;
  box-sizing: border-box;
  .content {
    min-height: 0;
  }
  .content-left {
    width: 210rpx;
    flex-shrink: 0;
  }
  .content-right {
    overflow: hidden;
    background-color: #fff;
  }
}
</style>
