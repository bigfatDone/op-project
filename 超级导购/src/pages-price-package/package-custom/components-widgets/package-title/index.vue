<template>
  <view :class="[setting.marginX ? 'op-p-x-lg' : '']">
    <view class="package-title op-p-y-lg" :class="titleClass">{{ value.title }}</view>
  </view>
</template>

<script>
export default {
  name: 'PackageTitle',
  props: {
    setting: {
      type: Object,
      default: () => {
        return {}
      }
    },
    align: {
      type: Object,
      default: () => {
        return {}
      }
    },
    type: {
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
  },
  computed: {
    titleClass() {
      return [this.type?.model || 'sm', this.align?.model || 'center']
    }
  }
}
</script>

<style lang="scss" scoped>
.package-title {
  color: #000;
  font-weight: 500;
  &.lg {
    font-size: 36rpx;
  }
  &.base {
    font-size: 32rpx;
  }
  &.sm {
    font-size: 28rpx;
  }
  &.left {
    text-align: left;
  }
  &.right {
    text-align: right;
  }
  &.center {
    text-align: center;
  }
}
</style>
