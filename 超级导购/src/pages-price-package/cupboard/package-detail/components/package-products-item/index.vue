<template>
  <view
    class="package-detail__package-products-item package-detail__selected-box"
    :style="packageProductsItemCustomStyle"
    v-if="packageProductsData"
  >
    <slot name="addBtn"></slot>
    <view
      class="package-products__pattern-item border-interval op-flex-y-center"
      v-for="(packageItem, packageIndex) in packageProductsData.extractedInfoList"
      :key="packageIndex"
    >
      <view class="op-flex-1">
        <ProductsItem :productsData="packageItem" border="none"></ProductsItem>
      </view>
    </view>
    <view v-if="showPrice" class="package-detail__upgrade-price">+ {{ packageProductsData.businessInfo.price }}元换</view>

    <view class="package-detail__selected op-flex op-flex-end op-flex-items-end" v-if="active">
      <view class="package-detail__selected-icon">
        <sl-icon name="case-xuanze" color="#fff" size="20" bold></sl-icon>
      </view>
    </view>
  </view>
</template>

<script>
// 套餐-产品组合 组件
import { handlePath, objectToStyle } from '@/utils/tools'

// 套餐-产品组件V1
import ProductsItem from '@/pages-price-package/cupboard/package-detail/components/products-item'

export default {
  components: { ProductsItem },
  props: {
    // 套餐-纯产品组合数据
    packageProductsData: {
      type: Object,
      default: null
    },
    // 背景颜色
    bgColor: {
      type: String,
      default: '#FFF'
    },
    // 边框
    border: {
      type: String,
      default: '1px solid #E7E7E7'
    },
    // 是否显示价格
    showPrice: {
      type: Boolean,
      default: false
    },
    // 选中状态
    active: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {}
  },
  computed: {
    packageProductsItemCustomStyle() {
      return objectToStyle({
        paddingTop: this.showPrice ? '50rpx' : '0',
        backgroundColor: this.bgColor,
        border: this.border
      })
    }
  },
  methods: {
    // 处理路径
    handlePath(path, size = 1024) {
      return handlePath(path, size)
    }
  }
}
</script>
<style lang="scss" scoped>
.package-detail__package-products-item {
  border-radius: 8px;
  position: relative;
  // .package-products__pattern-item {
  //   padding-bottom: 24rpx;
  //   &:last-child {
  //     padding-top: 0;
  //   }
  // }
  &.active {
    &::after {
      content: '\e773';
      position: absolute;
      bottom: 0;
      top: 0;
      left: 0;
      right: 0;
      border: 1rpx solid #6dda4b;
      color: #6dda4b;
      font-size: 18px;
      line-height: 18px;
      font-weight: normal;
    }
  }
  .border-interval {
    border-bottom: 1rpx solid #e7e7e7;
    &:last-child {
      border-bottom: none;
    }
  }
}
</style>
