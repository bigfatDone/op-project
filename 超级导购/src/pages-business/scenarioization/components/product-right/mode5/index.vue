<template>
  <view class="product-right-mode5">
    <!-- mode1：接收一维数组数据，一行三个布局 -->
    <view v-if="dataList.length">
      <view class="category-box">
        <view class="category-list op-flex-xy-center op-flex-wrap op-flex-between">
          <view class="category-li" v-for="(item, index) in dataList" :key="index" @click="handleClickItem(item)">
            <view class="op-flex-xy-center category-item">
              <sl-image-custom
                width="156rpx"
                height="156rpx"
                mode="aspectFit"
                :src="handlePath(item.picture || item.icon || DEFAULT_NO_DATA_IMAGE, 720)"
                radius="6rpx"
              ></sl-image-custom>
            </view>
            <view class="category-item-name op-nowrap">{{ item.name }}</view>
          </view>
          <!-- 用来占位的 -->
          <template v-if="dataList && dataList.length">
            <view class="category-li hide" v-for="otherItem in getFlexPerchLength(dataList.length, 3)" :key="otherItem"></view>
          </template>
        </view>
      </view>

      <!-- 这里没有滚动加载逻辑，暂时屏蔽 -->
      <!-- <u-loadmore status="nomore" nomore-text="我是有底线的" fontSize="24rpx" color="#666" bgColor="transparent" /> -->
    </view>
    <u-empty v-else-if="loading !== 'loading'" mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
  </view>
</template>

<script>
import { handlePath, getFlexPerchLength } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

export default {
  name: 'ProductRightmode5',
  // #ifdef MP-WEIXIN
  // 将自定义节点设置成虚拟的，更加接近Vue组件的表现，能更好的使用flex属性
  options: {
    virtualHost: true
  },
  // #endif
  props: {
    loading: {
      type: String,
      default: ''
    },
    dataList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE
    }
  },
  methods: {
    handlePath(path, size = 512, flag = true) {
      return handlePath(path, size, flag)
    },
    getFlexPerchLength,
    handleClickItem(item = null) {
      this.$emit('click', item)
    }
  }
}
</script>

<style lang="scss" scoped>
.product-right-mode5 {
  width: 100%;
  height: 100%;
  .category-box {
    .category-list {
      padding: 0 12rpx;
      .category-li {
        width: 33%;
        text-align: center;
        margin-bottom: 20rpx;
        &.hide {
          background-color: transparent;
        }
        .category-item-name {
          width: 156rpx;
          line-height: 42rpx;
          font-size: 24rpx;
          font-weight: 500;
          color: #333;
          text-align: center;
          margin: 16rpx auto 0;
        }
      }
      .category-item {
        width: 156rpx;
        height: 156rpx;
        margin: 0 auto;
        border: 1rpx solid #f5f5f5;
        overflow: hidden;
        border-radius: 6rpx;
      }
    }
  }
}
</style>
