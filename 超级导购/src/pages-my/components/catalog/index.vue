<template>
  <view class="catalog op-flex-y-center" v-if="list.length > 0" :class="customClass">
    <view v-if="title" class="catalog-title mr-2">{{ title }}</view>
    <view class="op-flex-1 overflow-hidden op-width-100">
      <scroll-view :scroll-x="true">
        <view class="op-flex-y-center">
          <view v-if="showAll" class="catalog-item" :class="{ active: allChecked }" @click="handleAllClick">全部</view>
          <view
            class="catalog-item"
            v-for="(item, index) in list"
            :key="index"
            :class="{ active: getItemActive(item, index) }"
            @click="handleItemClick(item, index)"
          >
            {{ getItemValue(item) }}
          </view>
          <slot name="more"></slot>
        </view>
      </scroll-view>
    </view>
  </view>
</template>
<script>
export default {
  props: {
    title: {
      type: String,
      default: ''
    },
    list: {
      type: Array,
      default: () => []
    },
    value: {
      type: Number,
      default: 0
    },
    multiple: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    showAll: {
      type: Boolean,
      default: false
    },
    labelKey: {
      type: String,
      default: 'name'
    },
    valueKey: {
      type: String,
      default: ''
    },
    customClass: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      selected: 0,
      multipleSelected: []
    }
  },
  computed: {
    // 未选择任何值，默认选中全部（如有全部按钮）
    allChecked() {
      if (this.multiple) {
        return this.multipleSelected.length === 0
      } else {
        return this.selected === null
      }
    }
  },
  watch: {
    value(value) {
      if (value === null || value === undefined) {
        this.selected = null
        this.multipleSelected = []
      } else if (this.multiple && JSON.stringify(value) !== JSON.stringify(this.multipleSelected)) {
        this.multipleSelected = value || []
      } else if (!this.multiple && this.selected !== value) {
        this.selected = value
      }
    }
  },
  methods: {
    getItemActive(item, index) {
      const checked = this.valueKey === '' ? index : typeof item === 'object' ? item[this.valueKey] : item
      if (this.multiple) {
        return this.multipleSelected.includes(checked)
      } else {
        return checked === this.selected
      }
    },
    getItemValue(item) {
      return typeof item === 'object' ? item[this.labelKey] : item
    },
    // 点击全部按钮，默认取消选择任何值
    handleAllClick() {
      if (this.disabled) {
        return
      }
      this.$emit('item-click', { item: null, index: -1 })
      if (this.multiple) {
        this.multipleSelected = []
        this.$emit('input', this.multipleSelected)
        this.$emit('change', this.multipleSelected)
      } else {
        this.selected = null
        this.$emit('input', this.selected)
        this.$emit('change', this.selected)
      }
    },
    // 点击选项
    handleItemClick(item, index) {
      if (this.disabled) {
        return
      }
      const checked = this.valueKey === '' ? index : typeof item === 'object' ? item[this.valueKey] : item
      if (this.multiple) {
        // 多选
        const i = this.multipleSelected.findIndex((value) => value === checked)
        if (i !== -1) {
          this.multipleSelected.splice(i, 1)
          this.$emit('item-click', { item, checked: false, index })
        } else {
          this.multipleSelected.push(checked)
          this.$emit('item-click', { item, checked: true, index })
        }
        this.$emit('input', this.multipleSelected)
        this.$emit('change', this.multipleSelected)
      } else {
        this.selected = checked
        this.$emit('item-click', { item, index })
        this.$emit('input', this.selected)
        this.$emit('change', this.selected)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.catalog {
  width: 100%;
  height: 80rpx;
  font-size: 24rpx;
  color: #333;
  .catalog-title {
    font-weight: 600;
  }
  .catalog-item {
    box-sizing: border-box;
    flex-shrink: 0;
    min-width: 152rpx;
    height: 58rpx;
    line-height: 58rpx;
    padding: 0 24rpx;
    margin-right: 16rpx;
    text-align: center;
    background: #f5f5f5;
    border-radius: 30rpx;
    &.active {
      font-weight: 500;
      color: #4378ff;
      background-color: #d1deff;
    }
  }
}
</style>
