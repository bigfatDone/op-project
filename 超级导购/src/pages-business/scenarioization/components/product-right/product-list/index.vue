<template>
  <view>
    <slot name="content"></slot>
    <!-- 滚动列表loadmore状态 -->
    <slot name="footer">
      <view class="op-p-y-lg" v-if="isShowLoadmore">
        <u-loadmore
          v-if="loading === '' || loading === 'loading' || (loading !== 'loading' && list.length)"
          :status="loadStatus || ''"
          :loading-text="loadingText"
          :loadmore-text="loadmoreText"
          :nomore-text="nomoreText"
          fontSize="24rpx"
          color="#666"
          @click.native="loadmoreAction"
        />
        <slot name="empty" v-else>
          <obn-empty :text="emptyText"></obn-empty>
          <slot name="empty-extra"></slot>
        </slot>
      </view>
    </slot>
  </view>
</template>
<script>
export default {
  props: {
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
    // 自定义显示的文字
    loadingText: {
      type: String,
      default: '努力加载中'
    },
    // 自定义显示的文字
    loadmoreText: {
      type: String,
      default: '点击加载更多'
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
    }
  },
  computed: {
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
    }
  },
  methods: {
    // 上拉加载
    loadmoreAction() {
      // 当前列表数量小于总条数&列表数量少于最大自动加载数才加载
      if (this.loadStatus === 'loadmore') {
        this.$emit('loadmore')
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
