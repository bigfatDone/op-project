<template>
  <view class="orderby-box" id="orderByBox">
    <view class="orderby-list op-m-l-lg">
      <view
        v-for="(item, index) in orderList"
        :key="index"
        class="op-flex-xy-center orderby-li"
        :class="{ active: orderBy === item.type }"
        @click="orderByClick(item)"
      >
        <i class="iconfont" :class="'icon-' + item.icon"></i>
        {{ item.name }}
      </view>
    </view>
    <view class="orderby-total" v-if="showRight">
      共找到
      <text class="num">{{ total }}</text>
      个结果
    </view>
    <view v-else>
      <slot></slot>
    </view>
  </view>
</template>

<script>
import { btnCollector } from '@/utils/tools'
export default {
  props: {
    showRight: {
      type: Boolean,
      default: true
    },
    total: {
      type: Number,
      default: 0
    },
    orderBy: {
      type: String,
      default: ''
    },
    biType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      orderList: [
        { name: '综合排序', icon: 'zonghepaixu', type: '' },
        { name: '最新', icon: 'shijian', type: 'createTime' },
        { name: '最热', icon: 'zuire', type: 'hot' }
      ]
    }
  },
  methods: {
    orderByClick(item) {
      if (this.biType) {
        btnCollector(`sale-tool-${this.biType}-list-click`)
      }
      this.$emit('orderByClick', item)
    },
    async getHeight() {
      const orderByBox = await this.$u.getRect('#orderByBox')
      console.log('orderByBox', orderByBox)
      return orderByBox.height
    }
  }
}
</script>

<style lang="scss" scoped>
.orderby-box {
  padding: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border-bottom: 1rpx solid #ededed;
  .orderby-list {
    display: flex;
    align-items: center;
    .orderby-li {
      margin-right: 48rpx;
      color: #333;
      font-size: 28rpx;
      font-weight: 400;
      line-height: 40rpx;
      .iconfont {
        font-size: 25rpx;
        margin-right: 8rpx;
      }
    }
    .active {
      color: #4367ff;
    }
  }
  .orderby-total {
    font-size: 24rpx;
    font-weight: 400;
    color: #333333;
    .num {
      color: #e6af65;
    }
  }
}
</style>
