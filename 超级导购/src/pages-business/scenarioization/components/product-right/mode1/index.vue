<template>
  <view class="product-right-mode1">
    <!-- mode1：接收一维数组数据，平铺展示，独占一行 -->
    <view v-if="dataList.length">
      <view class="category-li-tiled" v-for="(item, index) in dataList" :key="index" @click="handleClickItem(item)">
        <view class="op-flex-xy-center category-li-cover">
          <sl-image-custom
            width="492rpx"
            height="234rpx"
            mode="aspectFit"
            :src="handlePath(item.picture || DEFAULT_NO_DATA_IMAGE, 750)"
            radius="6rpx"
          ></sl-image-custom>
        </view>
        <view class="category-item-name op-nowrap">{{ item.name }}</view>
      </view>
    </view>
    <u-empty v-else-if="loading !== 'loading'" mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

export default {
  name: 'ProductRightMode1',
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
    handleClickItem(item) {
      this.$emit('click', item)
    }
  }
}
</script>

<style lang="scss" scoped>
.product-right-mode1 {
  width: 100%;
  height: 100%;
  .category-li-tiled {
    margin: 24rpx;
    .category-li-cover {
      height: 230rpx;
      border-radius: 16rpx;
      overflow: hidden;
    }
    &:first-child {
      margin-top: 0;
    }
    .category-item-name {
      font-weight: 400;
      font-size: 26rpx;
      color: #333333;
      padding: 24rpx;
      font-size: 26rpx;
    }
  }
}
</style>
