<template>
  <view :class="[setting.marginX ? 'op-p-x-lg' : '']">
    <text decode class="package-text" :class="[attrs.class ? attrs.class : 'introduce']">
      {{ value.text }}
    </text>
  </view>
</template>

<script>
export default {
  name: 'PackageText',
  props: {
    setting: {
      type: Object,
      default: () => {
        return {}
      }
    },
    attrs: {
      type: Object,
      default: () => {
        return {}
      }
    },
    value: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {}
  }
}
</script>

<style lang="scss" scoped>
.package-text {
  display: block;
  background: #ffffff;
  border-radius: 16rpx;
  font-weight: 400;
  color: #333333;
  text-align: justify;
  &.introduce {
    font-size: 28rpx;
    padding: 38rpx 24rpx;
  }
  &.describe {
    font-size: 24rpx;
    padding: 12rpx 24rpx;
  }
}
</style>
