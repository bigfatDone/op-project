<template>
  <div class="search-with-category op-flex op-flex-xy-center op-p-x-lg op-p-y-base">
    <div class="panel op-p-x-base op-flex-1 op-flex op-flex-xy-center" :style="customStyleConfig">
      <div class="icon op-m-r-base" @click="categoryClick">
        <u-icon name="search" size="40rpx" color="#000"></u-icon>
      </div>
      <template v-if="categoryText">
        <div class="category op-flex" @click="categoryClick">
          <div class="text">{{ categoryText }}</div>
          <div class="angle"></div>
        </div>
        <div class="border op-m-x-base"></div>
      </template>
      <div class="op-flex-1 op-m-r-base">
        <u-input
          v-model="keyword"
          :placeholder="placeholder"
          :disabled="disabled"
          border="none"
          @focus="onFocus"
          @blur="onBlur"
          @confirm="onSearch"
          @clear="onClear"
          :clearable="clearable"
          confirmType="search"
          disabledColor="transparent"
        ></u-input>
      </div>
    </div>
    <div class="action" :class="[showAction && inputFouced && 'action-show']" :style="actionStyleConfig" @click="onSearch">
      {{ actionText }}
    </div>
    <slot></slot>
    <div v-if="disabled" class="mask" @click.stop="disabledClick"></div>
  </div>
</template>
<script>
import { objectToStyle, isObject, isString, btnCollector } from '@/utils/tools'
export default {
  props: {
    categoryText: {
      type: String,
      default: ''
    },
    value: {
      type: String,
      default: ''
    },
    clearable: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: '请输入搜索关键字'
    },
    showAction: {
      type: Boolean,
      default: true
    },
    actionText: {
      type: String,
      default: '搜索'
    },
    actionStyle: {
      type: [String, Object],
      default: ''
    },
    customStyle: {
      type: [String, Object],
      default: ''
    },
    biType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      // keyword: ''
      inputFouced: false
    }
  },
  computed: {
    keyword: {
      get() {
        return this.value
      },
      set(v) {
        this.$emit('input', v)
      }
    },
    actionStyleConfig() {
      if (isString(this.actionStyle)) {
        return `${this.actionStyle}`
      }
      if (isObject(this.actionStyle)) {
        return objectToStyle(this.actionStyle)
      }
      return ''
    },
    customStyleConfig() {
      if (isString(this.customStyle)) {
        return `${this.customStyle}`
      }
      if (isObject(this.customStyle)) {
        return objectToStyle(this.customStyle)
      }
      return ''
    }
  },
  methods: {
    biCollectFn() {
      if (this.biType) {
        btnCollector(`sale-tool-${this.biType}-click`)
      }
    },
    // 获取焦点
    onFocus() {
      this.inputFouced = true
    },
    // 失去焦点
    onBlur() {
      this.inputFouced = false
    },
    // 点击输入框清除
    onClear() {
      this.biCollectFn()
      this.$emit('input', '')
      this.$emit('change', '')
    },
    // 点击完成或者点击搜索按钮
    onSearch() {
      this.biCollectFn()
      this.inputFouced = false
      this.$emit('search', this.keyword)
    },
    // 点击分类的事件
    categoryClick() {
      if (!this.categoryText) {
        return
      }
      this.biCollectFn()
      this.$emit('categoryClick')
    },
    // 禁用时，点击返回事件
    disabledClick() {
      this.biCollectFn()
      this.$emit('disabledClick')
    }
  }
}
</script>
<style lang="scss" scoped>
.search-with-category {
  width: 100%;
  box-sizing: border-box;
  position: relative;
  background: #f1f3f5;
  .panel {
    // transition: all 0.5s;
    background-color: #fff;
    height: 70rpx;
    line-height: 70rpx;
    border-radius: 35rpx;
    .border {
      height: 28rpx;
      border-right: 1rpx solid #eee;
    }
  }
  .category {
    position: relative;
    padding-right: 12rpx;
    .text {
      font-size: 28rpx;
      padding: 2rpx 5rpx;
      color: #000;
    }
    .angle {
      position: absolute;
      right: 0;
      bottom: 20rpx;
      width: 0;
      height: 0;
      border-color: #000;
      border-top-color: transparent;
      border-left-color: transparent;
      border-width: 4rpx;
      border-style: solid;
    }
  }
  .action {
    height: 80rpx;
    line-height: 80rpx;
    transition: all 0.2s;
    width: 0;
    margin-left: 0;
    overflow: hidden;
    text-align: center;
    white-space: nowrap;
    font-size: 28rpx;
    color: #333;
    &-show {
      width: 60rpx;
      padding-left: 20rpx;
    }
  }
  .mask {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;
    z-index: 10;
    // background-color: rgba(0, 0, 0, 0.3);
  }
}
</style>
