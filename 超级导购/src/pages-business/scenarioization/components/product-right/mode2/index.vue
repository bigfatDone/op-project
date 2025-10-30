<template>
  <view class="product-right-mode2">
    <!-- mode2：接收二维数组数据，一级数据展示标题，二级数据一行三个布局 -->
    <view v-if="dataList.length">
      <view v-for="(item, index) in dataList" :key="index" class="category-box">
        <view v-if="item.children.length">
          <view class="category-title" v-if="item.name && item.name !== '-'">{{ item.name }}</view>
          <view class="category-list op-flex-xy-center op-flex-wrap op-flex-between">
            <view class="category-li" v-for="(item2, index2) in item.children" :key="index2" @click="handleClickItem(item2)">
              <view class="op-flex-xy-center category-item">
                <sl-image-custom
                  width="156rpx"
                  height="156rpx"
                  mode="aspectFit"
                  :src="handlePath(item2.picture || item2.icon || DEFAULT_NO_DATA_IMAGE, 720)"
                  radius="6rpx"
                ></sl-image-custom>
              </view>
              <view class="category-item-name op-nowrap">{{ item2.name }}</view>
            </view>
            <!-- 用来占位的 -->
            <template v-if="item.children && item.children.length">
              <view class="category-li hide" v-for="otherItem in getFlexPerchLength(item.children.length, 3)" :key="otherItem"></view>
            </template>
          </view>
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
  name: 'ProductRightMode2',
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
.product-right-mode2 {
  width: 100%;
  height: 100%;
  .category-box {
    &:first-child {
      .category-title {
        padding-top: 0;
      }
    }
    .category-title {
      padding: 24rpx 20rpx 0 20rpx;
      font-size: 28rpx;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: bold;
      color: #333333;
      line-height: 40rpx;
    }
    .category-list {
      padding: 0 12rpx;
      margin-top: 12rpx;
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
