<template>
  <view class="flex" :style="{ padding: '0 ' + (offset || offsetO) }">
    <view class="left" id="left" :style="{ 'margin-right': offset || offsetW + 'rpx', width: waterfallWidth }">
      <slot name="left" :leftList="leftList"></slot>
    </view>
    <view class="right" id="right" :style="{ width: waterfallWidth }">
      <slot name="right" :rightList="rightList"></slot>
    </view>
  </view>
</template>

<script>
export default {
  name: 'WaterfallFlow2',
  props: {
    list: {
      type: Array, // 列表数据
      default: () => []
    },
    offset: {
      type: String, // offset 是offsetW和offsetO的简写，也就是同时包含最外边的边距和元素之间的间距
      default: '' // 传有这个属性不为空时offsetW和offsetO将不生效
    },
    offsetW: {
      type: [String, Number], // offsetW => offset Within 外边距，两个元素的中间边距
      default: 22
    },
    offsetO: {
      type: String, // offsetO => offset Outside 外边距，两个元素的最外边边距
      default: ''
    }
  },
  data() {
    return {
      leftList: [],
      rightList: [],
      current: 0,
      timer: null
    }
  },
  computed: {
    waterfallWidth() {
      return `calc(50% - ${this.offsetW / 2}rpx)`
    }
  },
  watch: {
    list(val) {
      // 数据追加，如果只是改变数据重新渲染，length长度一样，那么在这之前应该先调clear方法
      if (val.length > this.leftList.length + this.rightList.length) {
        this.pushQueue()
      } else if (!val.length) {
        this.clear()
      }
    }
  },
  methods: {
    // 渲染队列
    pushQueue() {
      if (this.leftList.length + this.rightList.length >= this.list.length) {
        this.$emit('load', {
          total: this.current,
          leftList: this.leftList,
          rightList: this.rightList
        })
        return
      }
      this.timer && clearTimeout(this.timer)
      // 高度计算越精确 延时需要设置的值越高
      this.timer = setTimeout(() => {
        const query = uni.createSelectorQuery().in(this)
        query.select('#left').boundingClientRect()
        query.select('#right').boundingClientRect()
        query.exec((res) => {
          const leftHeight = res[0].height // 获取左边列表的高度
          const rightHeight = res[1].height // 获取右边列表的高度
          if (this.list.length) {
            leftHeight <= rightHeight ? this.leftList.push(this.list[this.current]) : this.rightList.push(this.list[this.current])
            this.current++
            this.pushQueue() // 执行下一个队列
          }
        })
      }, 100)
    },
    // 清除数据，用于重新渲染
    clear() {
      this.leftList = []
      this.rightList = []
      this.current = 0
      clearTimeout(this.timer)
    },
    // 额外导出的方法，用于更新数据或强制重新渲染
    update() {
      this.clear()
      this.$nextTick(() => {
        this.pushQueue()
      })
    }
  }
}
</script>

<style scoped>
.flex {
  display: flex;
  width: 100%;
  height: auto;
  box-sizing: border-box;
}
.left,
.right {
  flex: 1;
  height: max-content;
}
</style>
