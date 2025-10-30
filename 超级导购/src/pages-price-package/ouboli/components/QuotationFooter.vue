<template>
  <view class="quotation-footer">
    <view
      class="btn"
      :class="{ 'op-m-r-20': list.length > 1 && index === 0 }"
      v-for="(item, index) in list"
      :key="index"
      @click="handle(item)"
      :style="{ backgroundColor: bgColor }"
    >
      {{ item.text }}
    </view>
  </view>
</template>

<script>
export default {
  props: {
    list: {
      type: Array,
      default: () => {}
    },
    bgColor: {
      type: String,
      default: '#AB8E74'
    }
  },
  methods: {
    handle(item) {
      this.$emit('handle', item)
    }
  }
}
</script>

<style lang="scss" scoped>
.quotation-footer {
  position: fixed;
  z-index: 10000;
  bottom: 0;
  width: 100%;
  height: 146rpx;
  background: #fff;
  padding: 24rpx 48rpx;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-around;
  .btn {
    flex: 1;
    height: 94rpx;
    line-height: 94rpx;
    text-align: center;
    background: #81504f;
    font-size: 32rpx;
    font-weight: 500;
    color: #fff;
    border-radius: 50rpx;
  }
}
</style>
