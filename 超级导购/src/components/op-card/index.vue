<template>
  <view class="card__container" :style="containerStyle">
    <view class="op-card__content" :style="style">
      <template v-if="showHead">
        <view class="op-card__head op-flex-y-center op-flex-between">
          <view v-if="title" class="op-card__title">
            <text v-text="title"></text>
          </view>
          <view v-else-if="$slots.title" class="op-card__title op-flex-1">
            <slot name="title"></slot>
          </view>
          <view v-if="$slots.right" class="op-card__right">
            <slot name="right"></slot>
          </view>
          <view v-if="isShrink" class="op-card__shrink-toggle">
            <u-button size="mini" type="primary" @click="toggleChange">{{ toggle ? '收起' : '展开' }}</u-button>
          </view>
        </view>
        <u-line v-if="isLine" class="line"></u-line>
      </template>
      <view v-if="$slots.content && (!isShrink || (isShrink && toggle))" class="op-card__content">
        <slot name="content"></slot>
      </view>
    </view>
  </view>
</template>
<script>
/**
 * op-card 卡片组件
 * @description 本组件一般用于区分模块。
 * @title {String} title 当前模块的标题
 * @showHead {String} showHead 是否展示head
 * @padding {String} padding 当前模块的内边距
 * @margin {String} margin 当前模块的外边距
 * @bgColor {String} bgColor 当前模块的背景颜色
 * @radius {String} radius 当前模块的圆角
 * @isShrink {Boolean} isShrink 是否需要展开收缩
 * @shrinkToggle {Boolean} shrinkToggle 收缩控制 默认展开
 */

import { objectToStyle } from '@/utils/tools.js'
export default {
  props: {
    title: {
      type: String,
      default: ''
    },
    showHead: {
      type: Boolean,
      default: true
    },
    padding: {
      type: String,
      default: '0'
    },
    margin: {
      type: String,
      default: '24rpx 24rpx 0'
    },
    bgColor: {
      type: String,
      default: '#FFF'
    },
    radius: {
      type: String,
      default: '12rpx'
    },
    isShrink: {
      type: Boolean,
      default: false
    },
    shrinkToggle: {
      type: Boolean,
      default: true
    },
    isLine: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      toggle: false
    }
  },
  computed: {
    containerStyle() {
      return objectToStyle({
        padding: this.margin
      })
    },
    style() {
      return objectToStyle({
        padding: this.padding,
        backgroundColor: this.bgColor,
        borderRadius: this.radius
      })
    }
  },
  mounted() {
    this.toggle = this.shrinkToggle
  },
  methods: {
    toggleChange() {
      if (!this.isShrink) {
        return
      }
      this.toggle = !this.toggle
    }
  }
}
</script>
<style lang="scss" scoped>
.op-card {
  &__head {
    padding: 24rpx;
  }
  &__title {
    font-size: 28rpx;
    font-weight: 500;
    color: #000;
  }
}
</style>
