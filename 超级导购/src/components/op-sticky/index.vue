<template>
  <view class="op-sticky__container" :style="{ height: isFixed ? height : 'auto' }">
    <view
      class="sticky-content"
      :class="{ statusFixed: isFixed }"
      :style="{
        top: offsetTop + 'rpx',
        zIndex: zIndex,
        width: width == 'auto' ? 'auto' : width,
        'padding-top': paddingTop + 'px',
        background: contentBgColor
      }"
      :id="eleId"
    >
      <slot></slot>
    </view>
  </view>
</template>

<script>
import { randomLen } from '@/utils/tools'
import { getSystemInfoSync } from '@/utils/uniapi.js'

let systemInfo = {}
let menuButtonBoundingInfo = {}

//#ifdef MP-WEIXIN
systemInfo = getSystemInfoSync()
menuButtonBoundingInfo = uni.getMenuButtonBoundingClientRect()
//#endif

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
    },
    // 是否开启安全区适配模式
    safeAreaInsetBottom: {
      type: Boolean,
      default: false
    },
    // 是否开启胶囊按钮适配模式
    menuButtonBounding: {
      type: Boolean,
      default: false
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
  computed: {
    safeAreaTop() {
      const safeAreaTop = systemInfo?.safeAreaInsets?.top || 0
      return +safeAreaTop
    },
    menuButtonBoundingTop() {
      const mTop = menuButtonBoundingInfo?.top || 0
      const mHeight = menuButtonBoundingInfo?.height || 0
      return +mTop + +mHeight
    },
    paddingTop() {
      if (!this.isFixed) {
        return 0
      } else if (this.menuButtonBounding) {
        return this.menuButtonBoundingTop
      } else if (this.safeAreaInsetBottom) {
        return this.safeAreaTop
      }
      return 0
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
    uni.$on('sticky-init', () => {
      this.getStickyH(`#${this.eleId}`)
    })
  },
  methods: {
    // 获取元素距离顶部的高度
    getStickyH(id) {
      // const that = this
      const query = uni.createSelectorQuery().in(this)
      query.selectViewport().scrollOffset()
      query.select(id).boundingClientRect()
      query.exec((res) => {
        // #ifndef H5
        this.viewH = res[0].scrollTop + res[1].top - uni.upx2px(this.offsetTop)
        // #endif
        // #ifdef H5
        this.viewH = res[0].scrollTop + res[1].top - uni.upx2px(this.offsetTop) + this.navBarH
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
    transition: padding 0.3s;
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
