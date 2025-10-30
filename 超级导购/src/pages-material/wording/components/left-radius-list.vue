<template>
  <div class="label-list">
    <div
      :class="[
        'item',
        value === item[props.value] && 'active',
        index === current + 1 && 'active-down',
        index === current - 1 && 'active-up'
      ]"
      v-for="(item, index) in list"
      :key="item[props.value]"
      @click="labelClick(index)"
    >
      {{ item[props.label] }}
    </div>
  </div>
</template>
<script>
export default {
  props: {
    value: {
      type: String,
      default: ''
    },
    list: {
      type: Array,
      default: () => []
    },
    // 是否自动选中第一个
    autoClickFirst: {
      type: Boolean,
      default: false
    },
    // 点击已选择的菜单是否可以取消选中
    clickCancel: {
      type: Boolean,
      default: false
    },
    props: {
      type: Object,
      default: () => ({ value: 'value', label: 'label' })
    }
  },
  computed: {
    current: {
      get() {
        return this.list.findIndex((x) => x[this.props.value] === this.value)
      },
      set(index) {
        this.$emit('input', index === -1 ? '' : this.list[index][this.props.value])
        this.$emit('change', { item: index === -1 ? null : this.list[index], index })
      }
    }
  },
  watch: {
    list(nv, ov) {
      if (this.autoClickFirst && nv.length && !ov.length) {
        this.current = 0
      }
    }
  },
  // created() {
  //   if (this.autoClickFirst && this.list.length) {
  //     this.current = 0
  //   }
  // },
  methods: {
    labelClick(index) {
      if (this.clickCancel && this.current === index) {
        this.current = -1
      } else {
        this.current = index
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.label-list {
  background-color: #fff;
  .item {
    box-sizing: border-box;
    background-color: #f1f3f5;
    font-size: $uni-font-size-base;
    color: $uni-text-color-grey;
    padding-left: 55rpx;
    line-height: 100rpx;
    &.active {
      padding-left: 43rpx;
      border-left: 8rpx solid $u-type-primary;
      color: $u-type-primary;
      background-color: #fff;
    }
    &.active-up {
      border-bottom-right-radius: 16rpx;
    }
    &.active-down {
      border-top-right-radius: 16rpx;
    }
  }
}
</style>
