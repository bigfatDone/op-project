<template>
  <!--
  <view class="service-order-tab">
    <view
      v-for="(item, index) in list"
      :key="index"
      :class="['service-order-item', { active: activeIndex === index }]"
      @click="handleSelect(index)"
    >
      <view class="op-brand" :class="['op-' + item.brand]"></view>
      <view class="op-category" :class="['op-' + item.category]"></view>
    </view>
  </view>
  -->
  <scroll-view class="tabs-panel" :scroll-x="true" v-if="list.length">
    <view class="tabs-content" :class="[center && totalWidth < screenWidth && 'small']" :style="totalWidthStyle">
      <!--nav列表-->
      <view
        v-for="(item, index) in list"
        @click="handleSelect(index)"
        :key="index"
        :class="['item op-flex-xy-center', activeIndex === index && 'active', item.disabled && 'disabled']"
      >
        <view v-if="item.isTodoTaskTimeout" class="op-m-r-10">
          <u-icon name="error-circle-fill" color="#fa3534" size="32rpx"></u-icon>
        </view>
        <view class="op-brand" :class="['op-' + item.brand]"></view>
        <view class="op-category" :class="['op-' + item.category]"></view>
        <!--待办标识-->
        <view class="dot" v-if="item.existTodoTask"></view>
      </view>
      <!--下划线-->
      <view class="line" :style="lineStyle"></view>
    </view>
  </scroll-view>
</template>
<script>
function getRect(selector, all = false, scope) {
  return new Promise((resolve) => {
    let query = null
    if (scope) {
      query = uni.createSelectorQuery().in(scope)
    } else {
      query = uni.createSelectorQuery()
    }
    query[all ? 'selectAll' : 'select'](selector)
      .boundingClientRect((rect) => {
        if (all && Array.isArray(rect) && rect.length) {
          resolve(rect)
        }
        if (!all && rect) {
          resolve(rect)
        }
      })
      .exec()
  })
}
const $item = '.tabs-content .item'
export default {
  props: {
    value: {
      type: Number,
      default: 0
    },
    lineWidth: {
      type: Number,
      default: 19
    },
    lineHeight: {
      type: Number,
      default: 3
    },
    center: {
      type: Boolean,
      default: false
    },
    list: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      totalWidth: 3000,
      containerWidth: 0,
      items: [],
      lineStyle: '',
      activeIndex: null
    }
  },
  computed: {
    totalWidthStyle() {
      return this.totalWidth ? `width: ${this.totalWidth}px` : ''
    },
    screenWidth() {
      if (this.containerWidth) {
        return this.containerWidth
      }
      try {
        const sysInfo = uni.getSystemInfoSync()
        return sysInfo ? sysInfo.safeArea?.width || sysInfo.screenWidth : 0
      } catch (e) {
        return 0
      }
    }
  },
  watch: {
    list: {
      handler(val) {
        // console.log('list change', val)
        this.initList()
      },
      deep: true,
      immediate: true
    },
    value(index) {
      if (index === this.activeIndex) {
        return
      }
      this.activeIndex = index
      this.updateLineStyle()
    }
  },
  methods: {
    // 计算各个item的宽度及总宽度
    async calcItemsWidth() {
      // console.log('calcItemsWidth 调用：items.value', this.items)
      const container = await getRect('.tabs-panel', false, this)
      this.containerWidth = container.width
      const rects = await getRect($item, true, this)
      for (let i = 0; i < rects.length; i++) {
        // console.log('items.value[i]', items.value[i])
        this.items[i].width = rects[i].width
      }
      this.totalWidth = rects.reduce((prev, curr) => prev + curr.width, 0)
      // console.log('totalWidth', totalWidth.value)
    },
    async updateLineStyle(animation = true) {
      // console.log('updateLineStyle 调用')
      const { lineWidth, lineHeight } = this
      const rects = await getRect($item, true, this)
      const rect = rects[this.activeIndex]
      if (!rect) {
        return
      }
      let left = rects.slice(0, this.activeIndex).reduce((prev, curr) => prev + curr.width, 0)
      left += (rect.width - lineWidth) / 2
      if (this.center && this.screenWidth > this.totalWidth) {
        left += (this.screenWidth - this.totalWidth) / 2
      }
      const transition = animation ? 'transition: width 300ms ease, transform 300ms ease;' : ''
      const lineStyleTemp = `
              height: ${lineHeight}px;
              width: ${lineWidth}px;
              transform: translateX(${left}px);
              ${transition}
            `
      // 防止重复绘制
      if (this.lineStyle !== lineStyleTemp) {
        this.lineStyle = lineStyleTemp
      }
      // console.log('updateLineStyle 结束： lineStyle', this.lineStyle)
    },
    handleSelect(index) {
      if (index === this.activeIndex) {
        return
      }
      this.activeIndex = index
      this.updateLineStyle()
      this.$emit('input', index)
      this.$emit('change', { index, item: this.list[index] })
    },
    async initList() {
      if (!this.list.length) {
        return
      }
      // 初始化list上的宽度
      this.items = this.list.map((x) => ({ ...x, width: 50 }))
      // 初始化当前选中的index
      this.activeIndex = this.value
      this.totalWidth = 3000 // 列表改变时，重新计算totalWidth
      this.$nextTick(async () => {
        // 计算各个item的宽度及总宽度
        await this.calcItemsWidth()
        // 更新navBar underline的偏移量
        await this.updateLineStyle(false)
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.tabs-panel {
  width: 100%;
  overflow: hidden;
  background-color: #fff;
  height: 100rpx;
  margin-bottom: 16rpx;
}
.tabs-content {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  // width: 3000rpx; // 设置一个很大的宽度，后续计算得到准确宽度
  height: 100%;
  position: relative;
  &.small {
    width: 100% !important;
    justify-content: center;
  }
  .item {
    min-width: 100rpx;
    height: 100%;
    padding: 0 20rpx;
    font-size: 28rpx;
    color: #333;
    white-space: nowrap;
    word-break: keep-all;
    position: relative;
    &.active {
      color: #4378ff;
      // font-weight: bold; // 英文状态下会导致换行
    }
    &.disabled {
      opacity: 0.5;
    }
    .dot {
      position: absolute;
      top: 22rpx;
      right: 2rpx;
      display: inline-block;
      width: 20rpx;
      height: 20rpx;
      margin-right: 15rpx;
      border-radius: 50%;
      background-color: red;
      border: 1px solid white;
    }
  }
  .line {
    position: absolute;
    bottom: 12rpx;
    left: 0;
    background-color: #4378ff;
    z-index: 1;
    border-radius: 2px;
  }
}
</style>
