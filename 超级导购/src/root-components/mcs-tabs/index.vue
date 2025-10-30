<template>
  <div class="op-tabs op-flex op-flex-y-center op-flex-around">
    <div
      class="item"
      :class="{ active: item[valueKey] === innerValue }"
      v-for="(item, index) in list"
      :key="index"
      @click="tabsClick(item)"
    >
      {{ item[nameKey] }}
    </div>
  </div>
</template>
<script>
export default {
  props: {
    list: {
      type: Array,
      default: () => []
    },
    nameKey: {
      type: String,
      default: 'name'
    },
    valueKey: {
      type: String,
      default: 'type'
    },
    value: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      innerValue: ''
    }
  },
  watch: {
    value(nv, ov) {
      // console.log('value change', nv, ov)
      if (nv !== this.innerValue && nv !== ov) {
        this.innerValue = nv
        if (ov) {
          this.$emit(
            'change',
            this.list.find((x) => x[this.valueKey] === nv)
          )
        }
      }
    }
  },
  created() {
    if (this.value) {
      this.innerValue = this.value
    } else if (this.list.length > 0) {
      this.innerValue = this.list[0][this.valueKey]
    }
  },
  methods: {
    tabsClick(e) {
      this.innerValue = e[this.valueKey]
      this.$emit('input', this.innerValue)
      this.$emit('change', e)
    }
  }
}
</script>
<style lang="scss" scoped>
.op-tabs {
  height: 92rpx;
  .item {
    color: #333;
    font-size: 32rpx;
    font-weight: 400;
    line-height: 44rpx;
    position: relative;
    &.active {
      color: #4367ff;
      font-weight: 600;
      &::after {
        content: '';
        display: block;
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 3rpx;
        background-color: #4367ff;
      }
    }
  }
}
</style>
