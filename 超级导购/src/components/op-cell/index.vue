<template>
  <view class="op-cell__container" :style="{ 'background-color': bgColor }">
    <view class="op-flex op-flex-xy-center op-flex-between" :style="style" @click="toggleChange">
      <view class="op-cell__title op-flex" :style="titleStyle" v-if="$slots.title || title">
        <view :class="{ 'op-required': required }"></view>
        <view v-if="$slots.title">
          <slot name="title"></slot>
        </view>
        <view v-else-if="title" class="op-m-r-10">
          <view v-text="title"></view>
        </view>
      </view>
      <view v-if="isShrink">
        <u-icon :name="toggle ? 'arrow-up' : 'arrow-down'" size="28rpx"></u-icon>
      </view>
      <view class="op-cell__content op-flex-1" :style="contentStyle" v-if="!isShrink && !isBlock">
        <view class="op-flex op-flex-y-center op-flex-end" @click="contentClick">
          <view v-if="content">
            <view v-text="content"></view>
          </view>
          <slot />
        </view>
      </view>
      <view v-if="arrowRight" class="op-m-l-10" @click="onClickArrowRight">
        <u-icon name="arrow-right" size="28rpx"></u-icon>
      </view>
    </view>

    <view
      v-if="(isShrink && toggle) || (!isShrink && isBlock)"
      :style="{ padding: padding, 'padding-top': isBlock ? '0' : '24rpx', 'text-align': align, position: 'relative' }"
    >
      <view class="op-cell__border-top" v-if="isShrink && toggle" :style="{ padding: borderIndent }">
        <u-line class="line"></u-line>
      </view>
      <view class="op-cell__content op-flex-1" :style="contentStyle">
        <view v-if="content">
          <view v-text="content" :style="{ color: disabled ? '#999' : '#333' }"></view>
        </view>
        <slot />
      </view>
    </view>

    <view class="op-cell__border" v-if="border" :style="{ padding: borderIndent }">
      <u-line class="line" :color="borderColor"></u-line>
    </view>
  </view>
</template>
<script>
/**
 * op-cell 单元格组件
 * @description cell单元格一般用于一组列表的情况，比如个人中心页，设置页等
 * @title {String} title 标题
 * @titleWidth {String} titleWidth 标题宽度
 * @titleSize {String} titleSize 标题大小
 * @content {String} content 内容
 * @contentSize {String} contentSize 内容字体大小
 * @padding {String} padding 内边距
 * @border {Boolean} border 是否展示分割线
 * @borderIndent {String} borderIndent 分割线缩进
 * @arrowRight {Boolean} arrowRight 是否需要展开右侧箭头
 * @isShrink {Boolean} isShrink 是否需要展开收缩
 * isShrink 为 true 时自动变成单独块展示 不要和isBlock一起使用
 * @shrinkToggle {Boolean} shrinkToggle 收缩控制 默认展开
 * @isBlock {Boolean} isBlock content是否单独成一块
 * @required {Boolean} required 是否展示必填标志
 */

import { objectToStyle } from '@/utils/tools.js'
export default {
  props: {
    title: {
      type: String,
      default: ''
    },
    titleWidth: {
      type: String,
      default: '200rpx'
    },
    titleSize: {
      type: String,
      default: '26rpx'
    },
    titleWeight: {
      type: String,
      default: '400'
    },
    titleColor: {
      type: String,
      default: '#333'
    },
    content: {
      type: String,
      default: ''
    },
    contentBgColor: {
      type: String,
      default: '#fff'
    },
    contentSize: {
      type: String,
      default: '26rpx'
    },
    bgColor: {
      type: String,
      default: 'transparent'
    },
    padding: {
      type: String,
      default: '24rpx'
    },
    align: {
      type: String,
      default: 'left'
    },
    border: {
      type: Boolean,
      default: true
    },
    borderColor: {
      type: String,
      default: '#F2F2F2'
    },
    borderIndent: {
      type: String,
      default: '0 0 0 24rpx'
    },
    arrowRight: {
      type: Boolean,
      default: false
    },
    isShrink: {
      type: Boolean,
      default: false
    },
    shrinkToggle: {
      type: Boolean,
      default: true
    },
    isBlock: {
      type: Boolean,
      default: false
    },
    required: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      toggle: false
    }
  },
  computed: {
    style() {
      return objectToStyle({
        padding: this.padding
      })
    },
    titleStyle() {
      return objectToStyle({
        width: this.titleWidth,
        fontSize: this.titleSize,
        fontWeight: this.titleWeight,
        color: this.titleColor
      })
    },
    contentStyle() {
      return objectToStyle({
        width: this.isBlock ? '100%' : `calc(100% - ${this.titleWidth})`,
        textAlign: this.align,
        fontSize: this.contentSize,
        flex: 1,
        minHeight: '10rpx',
        background: this.contentBgColor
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
    },
    contentClick() {
      if (!this.disabled) {
        this.$emit('contentClick')
      }
    },
    onClickArrowRight() {
      if (!this.disabled) {
        this.$emit('onClick')
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.op-cell {
  &__container {
    position: relative;
  }
  &__title {
    color: #000;
    text-align: left;
  }
  &__content {
    color: #333;
    overflow: hidden;
  }
  &__border-top {
    position: absolute;
    top: 0;
    right: 0;
  }
}
</style>
