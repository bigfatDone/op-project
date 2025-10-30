<template>
  <!-- 滚动列表内容 -->
  <view :class="customClass" :style="styleConfig">
    <slot name="content"></slot>
    <!-- 滚动列表loadmore状态 -->
    <view class="op-p-y-lg">
      <u-loadmore
        v-if="loading === '' || loading === 'loading' || (loading !== 'loading' && list.length)"
        :status="loadStatus || ''"
        :loading-text="loadingText"
        :loadmore-text="autoLoadList ? loadmoreText : maxCountText"
        :nomore-text="nomoreText"
        bgColor="transparent"
      />
      <slot name="empty" v-else>
        <u-empty mode="list" :text="emptyText" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
      </slot>

      <view class="go-on-loadmore op-phone" v-if="!autoLoadList && loadStatus === 'loadmore'" @click="$emit('reachBottom')">继续加载</view>
    </view>
  </view>
</template>
<script>
import { objectToStyle, isObject, isString } from '@/utils/tools'
export default {
  props: {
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
    /*
        loading 数据请求状态 默认: loading 成功: success 错误: error
      */
    loading: {
      type: String,
      default: 'loading'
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
    // 最大自动加载数，达到后提示不再加载，设置为0则不限制
    maxCount: {
      type: [String, Number],
      default: 0
    },
    maxCountText: {
      type: String,
      default: '为您的设备性能考虑不再自动加载更多'
    }
  },

  computed: {
    styleConfig() {
      if (this.customClass) {
        return ''
      }
      if (isString(this.customStyle)) {
        return `${this.customStyle};`
      }
      if (isObject(this.customStyle)) {
        return objectToStyle({
          ...this.customStyle
        })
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
      if (this.loading !== '' && this.loading !== 'loading') {
        loadStatus = this.list.length < this.total ? 'loadmore' : 'nomore'
      }
      return loadStatus
    },
    autoLoadList() {
      return this.list.length < this.total && (!this.maxCount || this.list.length < this.maxCount)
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
