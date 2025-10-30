<template>
  <!-- 滚动列表 -->
  <scroll-view :style="scrollStyle" scroll-y @scrolltolower="scrolltolower" @scroll="onScroll">
    <slot></slot>
    <!-- 滚动列表内容 -->
    <view class="op-case-content" v-if="dataList.length">
      <view class="op-case-content-box">
        <PackageItem v-for="(item, index) in dataList" :key="index" :item="item" :imgRadius="imgRadius"></PackageItem>
      </view>
    </view>
    <view>
      <!-- 滚动列表loadmore状态 -->
      <view class="op-p-y-10" :style="{ 'background-color': 'transparent' }">
        <u-loadmore
          v-if="loading === 'loading' || (loading !== 'loading' && dataList.length)"
          :status="loading"
          loading-text="努力加载中"
          loadmore-text="轻轻上拉"
          nomore-text="我是有底线的"
          bgColor="transparent"
        />
        <view v-else-if="dataList.length > 0 && dataList.length < 10"></view>
        <u-empty
          v-else-if="!dataList.length && loading === 'nomore'"
          mode="list"
          :text="emptyText"
          icon="https://mtdsosscdn.oppein.com/empty/list.png"
        ></u-empty>
      </view>
    </view>
    <slot name="bottom"></slot>
  </scroll-view>
</template>

<script>
import { objectToStyle } from '@/utils/tools.js'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import PackageItem from './package-item.vue'

export default {
  components: {
    PackageItem
  },
  props: {
    height: {
      type: String,
      default: 'calc(100vh)'
    },
    bgColor: {
      type: String,
      default: '#F1F3F5'
    },
    dataList: {
      type: Array,
      default: () => []
    },
    loading: {
      type: String,
      default: 'loadmore'
    },
    emptyText: {
      type: String,
      default: '暂时没有数据'
    },
    marketClassify: {
      type: String,
      default: ''
    },
    imgRadius: {
      type: Number,
      default: 8
    }
  },
  data() {
    return {
      current: 0,
      timer: null,
      DEFAULT_NO_DATA_IMAGE
    }
  },
  computed: {
    scrollStyle() {
      return objectToStyle({
        height: this.height,
        boxSizing: 'border-box',
        backgroundColor: this.bgColor
      })
    }
  },
  methods: {
    scrolltolower() {
      this.$emit('scrolltolower')
    },
    onScroll(e) {
      this.$emit('onScroll', e)
    }
  }
}
</script>

<style lang="scss" scoped>
.op-case-content-box {
  overflow: hidden;
}
.empty-data {
  font-size: 28rpx;
  color: #333;
  padding: 20rpx;
}
</style>
