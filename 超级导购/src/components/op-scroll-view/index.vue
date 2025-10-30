<template>
  <scroll-view scroll-y class="op-height-100" :style="styleConfig" :id="listId">
    <view>
      <slot name="content"></slot>
    </view>
  </scroll-view>
</template>
<script>
import { objectToStyle, isObject, isString } from '@/utils/tools'
import { mapGetters } from 'vuex'
export default {
  props: {
    autoInit: {
      type: Boolean,
      default: false
    },
    listId: {
      type: String,
      default: 'scrollList'
    },
    customClass: {
      type: [String, Object, Array],
      default: ''
    },
    customStyle: {
      type: Object,
      default: () => ({})
    },
    // 单位px
    bottom: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      scrollListHeight: '100vh'
    }
  },
  computed: {
    ...mapGetters(['systemInfo']),
    styleConfig() {
      if (this.customClass) {
        return ''
      }
      if (isString(this.customStyle)) {
        return `background-color: #f4f4f4;height: ${this.scrollListHeight};${this.customStyle}`
      }
      if (isObject(this.customStyle)) {
        return objectToStyle({
          backgroundColor: '#f4f4f4',
          height: this.scrollListHeight,
          ...this.customStyle
        })
      }
      return ''
    }
  },
  mounted() {
    if (this.autoInit) {
      this.initScroll()
    }
  },
  methods: {
    // 初始化滚动组件高度
    initScroll(retryTimes = 0) {
      //想要获取高度的元素名（class/id）
      const titleH = uni
        .createSelectorQuery()
        .in(this)
        .select('#' + this.listId)
      // console.log('createSelectorQuery', titleH)
      if (!titleH) {
        // 如没有找到元素，0.2秒后重试，最多重试3次
        if (retryTimes >= 3) {
          return
        }
        setTimeout(() => {
          this.initScroll(retryTimes + 1)
        }, 200)
        return
      }
      titleH
        .boundingClientRect((data) => {
          const top = data?.top || 0
          this.scrollListHeight = 'calc(100vh - ' + (top + this.bottom) + 'px)'
          // this.scrollListHeight = this.systemInfo.windowHeight - top - this.bottom - this.headerHeight + 'px'
          //计算高度：元素高度=窗口高度-元素距离顶部的距离（data.top）
        })
        .exec()
    }
  }
}
</script>
