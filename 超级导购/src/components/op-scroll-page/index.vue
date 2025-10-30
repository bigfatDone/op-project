<template>
  <!-- 瀑布流组件与此组件不可混用 -->
  <view class="op-scroll-list-container op-flex op-flex-column" :style="{ height: scrollContainerHeight }">
    <!-- 滚动列表头部 例：搜索组件 -->
    <view v-if="$slots.head">
      <slot name="head"></slot>
    </view>
    <view class="scroll-view op-flex-1 op-flex-shrink" :style="styleConfig">
      <!-- 滚动列表 -->
      <scroll-view
        style="height: 100%"
        scroll-y
        :scroll-top="scrollTop"
        @scrolltolower="reachBottom"
        :refresher-enabled="enabled"
        :refresher-triggered="triggered"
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
        <view v-if="showLoad">
          <!-- 滚动列表loadmore状态 -->
          <view class="op-p-y-10" :style="{ 'background-color': loadmoreBackground }">
            <u-loadmore
              v-if="(loading === 'loading' || (loading !== 'loading' && list.length)) && isShowLoadmore"
              :status="loadStatus"
              :loading-text="loadingText"
              :loadmore-text="loadmoreText"
              :nomore-text="nomoreText"
              :bgColor="loadmoreBackground"
            />
            <u-empty v-if="!list.length && loading !== 'loading' && showEmpty" mode="list" :text="emptyText" :icon="emptyImg"></u-empty>
          </view>
        </view>
      </scroll-view>
    </view>
    <!-- 滚动列表底部 例：确认按钮 -->
    <view v-if="$slots.foot">
      <slot name="foot"></slot>
    </view>
  </view>
</template>
<script>
import { objectToStyle, isObject, isString, isExistHeader } from '@/utils/tools'
import { EMPTY_LIST_IMG } from '@/utils/_var'

export default {
  props: {
    showEmpty: {
      type: Boolean,
      default: true
    },
    showLoad: {
      type: Boolean,
      default: true
    },
    listId: {
      type: String,
      default: 'scrollList'
    },
    // 列表数据
    list: {
      type: Array,
      default() {
        return []
      }
    },
    // 列表总条数
    total: {
      type: [Number, String],
      default: 0
    },
    // 总高度 若有
    topHeight: {
      type: [Number, String],
      default: 0
    },
    /*
      loading 数据请求状态 默认: loading 成功: success 错误: error
    */
    loading: {
      type: String,
      default: 'loading'
    },
    // loadmore背景颜色
    loadmoreBackground: {
      type: String,
      default: 'transparent'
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
      default: '我是有底线的'
    },
    // 数据为空的文字提示
    emptyText: {
      type: String,
      default: '暂时没有数据'
    },
    // 滚动模块style
    customStyle: {
      type: [String, Object],
      default: ''
    },
    // 是否展示底部动态
    isShowLoadmore: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      emptyImg: EMPTY_LIST_IMG,
      scrollTop: 0
    }
  },
  computed: {
    styleConfig() {
      if (isString(this.customStyle)) {
        return `${this.customStyle}`
      }
      if (isObject(this.customStyle)) {
        return objectToStyle(this.customStyle)
      }
      return ''
    },
    loadStatus() {
      let loadStatus = 'loading'
      const statusConfig = {
        loading: 'loading',
        success: 'noData',
        error: 'error'
      }
      loadStatus = statusConfig[this.loading] || 'loading'
      if (this.loading !== 'loading') {
        loadStatus = this.list.length < this.total ? 'loadmore' : 'nomore'
      }
      return loadStatus
    },
    headIsExist() {
      let header = false
      /* #ifdef H5 */
      header = isExistHeader()
      /* #endif */
      return header
    },
    headerHeight() {
      return this.headIsExist ? 44 : 0
    },
    scrollContainerHeight() {
      let height = '100vh'
      const headerHeight = +this.topHeight + +this.headerHeight
      height = `calc(100vh - ${headerHeight}px)`
      return height
    }
  },
  methods: {
    // 初始化滚动组件高度
    async initScroll() {},
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.list.length < this.total) {
        this.$emit('reachBottom')
      }
    },
    // 滚动条置顶
    scrollToTop() {
      this.scrollTop = 0 + Math.random()
    }
  }
}
</script>
<style lang="scss" scoped>
.op-scroll-list-container {
  height: 100vh;

  .scroll-view {
    min-height: 0;
  }
}
</style>
