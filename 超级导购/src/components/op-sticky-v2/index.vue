<template>
  <view class="op-sticky__container" :style="{ height: isFixed ? height : 'auto' }">
    <view
      class="sticky-content"
      :class="{ statusFixed: isFixed }"
      :style="{
        top: offsetTop + 'px',
        zIndex: zIndex,
        width: width == 'auto' ? 'auto' : width,
        background: isFixed ? fixedContentBgColor : contentBgColor
      }"
      :id="eleId"
    >
      <slot></slot>
    </view>
  </view>
</template>

<script>
import { randomLen } from '@/utils/tools'

export default {
  props: {
    // 距离顶部多高吸顶，单位rpx
    eleId: {
      type: String,
      default: `opSticky${randomLen(11)}`
    },
    // 距离顶部多高吸顶，单位rpx
    offsetTop: {
      type: [Number, String],
      default: 0
    },
    // 置顶模块背景颜色
    contentBgColor: {
      type: String,
      default: '#FFF'
    },
    // 置顶是模块颜色
    fixedContentBgColor: {
      type: String,
      default: '#FFF'
    },
    // 图层
    zIndex: {
      type: [Number, String],
      default: 10
    },
    // 滚动条参数
    scrollTop: {
      type: Number,
      default: 0
    },
    // 是否开启吸顶功能
    enable: {
      type: Boolean,
      default: true
    },
    // 因fixed定位忽略了h5导航栏高度，这里加上导航栏高度，不需要定义为0即可(非h5请忽略)
    navBarH: {
      type: [Number, String],
      default: 44
    }
  },
  data() {
    return {
      viewH: 0, // 获取元素距离顶部的高度
      isFixed: false, //是否吸顶
      height: 'auto',
      width: 'auto'
    }
  },
  watch: {
    scrollTop(val) {
      if (val > this.viewH && this.enable) {
        this.isFixed = true
      } else {
        this.isFixed = false
      }
    },
    enable(val) {
      if (val === false) {
        this.isFixed = false
      }
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.getStickyH(`#${this.eleId}`)
    })
    uni.$on('sticky-init-v2', () => {
      this.getStickyH(`#${this.eleId}`)
    })
  },
  destroyed() {
    uni.$off('sticky-init-v2', () => {
      this.getStickyH(`#${this.eleId}`)
    })
  },
  methods: {
    resetStickyH() {
      this.getStickyH(`#${this.eleId}`)
    },
    // 获取元素距离顶部的高度
    getStickyH(id) {
      // const that = this
      const query = uni.createSelectorQuery().in(this)
      query.selectViewport().scrollOffset()
      query.select(id).boundingClientRect()
      query.exec((res) => {
        // #ifndef H5
        this.viewH = res[0].scrollTop + res[1].top - this.offsetTop
        // #endif
        // #ifdef H5
        this.viewH = res[0].scrollTop + res[1].top - this.offsetTop + this.navBarH
        // #endif
        if (res[1]) {
          this.height = res[1]?.height ? res[1]?.height + 'px' : 'auto'
          this.width = res[1]?.width ? res[1]?.width + 'px' : 'auto'
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.op-sticky__container {
  .sticky-content {
    background-color: #fff;
    transition: all 0.3s;
  }
}
.statusFixed {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10;
}
</style>
