<template>
  <scroll-view
    scroll-y
    :class="customClass"
    :style="styleConfig"
    @scrolltolower="reachBottom"
    :refresher-enabled="enabled"
    :refresher-threshold="threshold"
    :refresher-triggered="triggered"
    :scroll-top="scrollTop"
    @refresherpulling="onPulling"
    @refresherrefresh="onRefresh"
    @refresherrestore="onRestore"
    @refresherabort="onAbort"
    :id="listId"
  >
    <!-- 滚动列表内容 -->
    <view>
      <slot name="content"></slot>
    </view>
    <!-- 滚动列表loadmore状态 -->
    <slot name="footer">
      <view class="op-p-y-lg" v-if="isShowLoadmore">
        <u-loadmore
          v-if="loading === '' || loading === 'loading' || (loading !== 'loading' && list.length)"
          :status="loadStatus || ''"
          :loading-text="loadingText"
          :loadmore-text="autoLoadList ? loadmoreText : maxCountText"
          :nomore-text="nomoreText"
          bgColor="transparent"
        />
        <slot name="empty" v-else>
          <obn-empty :text="emptyText"></obn-empty>
          <slot name="empty-extra"></slot>
        </slot>

        <view class="go-on-loadmore op-phone" v-if="!autoLoadList && loadStatus === 'loadmore'" @click="$emit('reachBottom')">
          继续加载
        </view>
        <view :style="{ height: safePaddingBottomHeight }" class="safe-padding-bottom"></view>
      </view>
    </slot>
  </scroll-view>
</template>
<script>
import { objectToStyle, isObject, isString } from '@/utils/tools'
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
    // 列表数据
    list: {
      type: Array,
      default: () => []
    },
    // 列表总条数
    total: {
      type: [Number, String],
      default: 0
    },
    // 是否展示loadmore
    isShowLoadmore: {
      type: Boolean,
      default: true
    },
    // 数据请求状态 默认: loading 成功: success 错误: error
    loading: {
      type: String,
      default: 'loading'
    },
    // 底部内容高度
    bottom: {
      type: Number,
      default: 0
    },
    // 是否开启自定义刷新
    enabled: {
      type: Boolean,
      default: false
    },
    // 设置自定义下拉刷新阈值
    threshold: {
      type: Number,
      default: 45
    },
    // 设置当前下拉刷新状态，true 表示下拉刷新已经被触发，false 表示下拉刷新未被触发
    triggered: {
      type: Boolean,
      default: false
    },
    // 自定义下拉刷新控件被下拉
    onPulling: {
      type: Function,
      default: () => {}
    },
    // 自定义下拉刷新被触发
    onRefresh: {
      type: Function,
      default: () => {}
    },
    // 自定义下拉刷新被复位
    onRestore: {
      type: Function,
      default: () => {}
    },
    // 自定义下拉刷新被中止
    onAbort: {
      type: Function,
      default: () => {}
    },
    // 自定义显示的文字
    loadingText: {
      type: String,
      default: '努力加载中'
    },
    // 自定义显示的文字
    loadmoreText: {
      type: String,
      default: '轻轻上拉'
    },
    // 自定义显示的文字
    nomoreText: {
      type: String,
      default: '没有更多了'
    },
    // 数据为空的文字提示
    emptyText: {
      type: String,
      default: '暂时没有数据'
    },
    // 最大自动加载数，达到后提示不再加载，设置为0则不限制
    maxCount: {
      type: [String, Number],
      default: 100
    },
    maxCountText: {
      type: String,
      default: '为您的设备性能考虑不再自动加载更多'
    },
    safePaddingBottomHeight: {
      type: [String, Number],
      default: '0'
    },
    scrollTop: {
      type: [String, Number],
      default: ''
    }
  },
  data() {
    return {
      scrollListHeight: '70vh' // 列表滚动高度
    }
  },
  computed: {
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
    },
    systemInfo() {
      return this.$store.getters.systemInfo
    },
    loadStatus() {
      let loadStatus = 'loading'
      const statusConfig = {
        loading: 'loading',
        success: 'noData',
        error: 'error'
      }
      loadStatus = statusConfig[this.loading] || 'loading'
      if (this.loading !== '' && this.loading !== 'loading') {
        loadStatus = this.list.length < this.total ? 'loadmore' : 'nomore'
      }
      return loadStatus
    },
    autoLoadList() {
      return this.list.length < this.total && (!this.maxCount || this.list.length < this.maxCount)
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
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数&列表数量少于最大自动加载数才加载
      if (this.autoLoadList) {
        this.$emit('reachBottom')
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.scroll-view {
  min-height: 0;
}
.go-on-loadmore {
  text-align: center;
}
</style>
