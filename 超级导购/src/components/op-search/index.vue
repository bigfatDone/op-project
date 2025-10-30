<template>
  <view class="op-search op-flex op-flex-1 op-flex-xy-center" :style="style">
    <u-search
      class="op-flex-1"
      :shape="shape"
      :bg-color="bgColor"
      :placeholder="placeholder"
      v-model="searchText"
      @search="handlerSearch"
      @custom="handlerSearch"
      @clear="handlerClear"
      @confirm="handlerSearch"
      @blur="handleBlur"
      @focus="handleFocus"
      @input="handleInput"
      @click="handleClick"
      :animation="animation"
      :show-action="showAction"
      :actionStyle="_actionStyle"
      :clearabled="clearabled"
      :disabled="disabled"
      confirm-type="search"
    ></u-search>
    <view v-if="$slots.right" class="op-p-m-20">
      <slot name="right"></slot>
    </view>
  </view>
</template>

<script>
import { objectToStyle } from '@/utils/tools.js'
// import { Alert } from '@/utils/dialog'
export default {
  props: {
    value: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: '请输入搜索项'
    },
    // 搜索框形状
    shape: {
      type: String,
      default: 'round' //可选值square
    },
    // 搜索框容器样式
    padding: {
      type: String,
      default: '16rpx 24rpx'
    },
    // 搜索框容外层样式
    backgroundColor: {
      type: String,
      default: ''
    },
    // 搜索框背景颜色
    bgColor: {
      type: String,
      default: '#fff'
    },
    // 是否开启右边控件
    showAction: {
      type: Boolean,
      default: true
    },
    // 是否聚焦时才显示
    animation: {
      type: Boolean,
      default: true
    },
    actionStyle: {
      type: Object,
      default: () => {
        return {
          fontSize: '28rpx',
          padding: '22rpx 0rpx 22rpx 5rpx'
        }
      }
    },
    // 是否开启清空控件
    clearabled: {
      type: Boolean,
      default: false
    },
    zIndex: {
      type: Number,
      default: 100
    },
    // 是否禁用当前搜索能力 禁用时点击触发click事件
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      searchText: ''
    }
  },
  computed: {
    style() {
      return objectToStyle({
        padding: this.padding,
        'background-color': this.backgroundColor,
        zIndex: this.zIndex
      })
    },
    _actionStyle() {
      return this.showAction ? this.actionStyle : {}
    }
  },
  watch: {
    value(data) {
      this.searchText = data
    }
  },
  mounted() {
    this.searchText = this.value
  },
  methods: {
    // 开始搜索
    handlerSearch() {
      this.$emit('onSearch', this.searchText)
    },
    handleBlur() {
      this.$emit('onBlur', this.searchText)
    },
    handleFocus() {
      this.$emit('onFocus', this.searchText)
    },
    handleInput() {
      this.$emit('input', this.searchText)
      this.$emit('onInput', this.searchText)
    },
    // 清空搜索
    handlerClear() {
      this.searchText = ''
      this.$emit('input', this.searchText)
      this.$emit('onClear', this.searchText)
    },
    // disabled 为true时触发
    handleClick() {
      this.$emit('handleClick')
    },
    setSearchValue(value) {
      this.searchText = value || ''
    }
  }
}
</script>
