<template>
  <view class="op-checkbox__group op-flex-xy-center">
    <view v-if="shape === 'circle'" class="op-checkbox__item1 op-flex-xy-center" :class="{ active: value }" :style="itemStyle">
      <u-icon v-if="value" name="checkbox-mark" color="#FFFFFF"></u-icon>
    </view>
    <view v-else class="op-checkbox__item op-flex-xy-center" :class="{ active: value }" :style="itemStyle">
      <u-icon v-if="value" name="checkbox-mark" color="#FFFFFF"></u-icon>
    </view>
  </view>
</template>
<script>
/**
 * op-cell 单元格组件
 * @description 用于选择组件 u-view提供的不够灵活 这个自定一个用于选择的组件
 * @value {String} value 是否选中
 */

import { objectToStyle } from '@/utils/tools.js'
export default {
  props: {
    value: {
      type: Boolean,
      default: false
    },
    // 形状 square 方形 circle 圆形
    shape: {
      type: String,
      default: 'square'
    },
    size: {
      type: String,
      default: '30rpx'
    },
    activeColor: {
      type: String,
      default: '#4367ff'
    },
    defaultColor: {
      type: String,
      default: '#c8c9cc'
    }
  },
  data() {
    return {}
  },
  computed: {
    itemStyle() {
      return objectToStyle({
        width: this.size,
        height: this.size,
        backgroundColor: this.value ? this.activeColor : '#fff',
        borderColor: this.value ? this.activeColor : this.defaultColor
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.op-checkbox {
  &__group {
    border-radius: 3px;
    overflow: hidden;
    width: 80rpx;
  }
  &__item {
    background-color: transparent;
    border: 1px solid #c8c9cc;
    border-radius: 6rpx;
  }
  &__item1 {
    background-color: transparent;
    border: 1px solid #c8c9cc;
    border-radius: 50%;
  }
}
</style>
