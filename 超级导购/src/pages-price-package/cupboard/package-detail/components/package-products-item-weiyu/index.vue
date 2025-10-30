<template>
  <view class="package-detail__package-products-item" :style="packageProductsItemCustomStyle" v-if="packageProductsData">
    <slot name="addBtn"></slot>
    <view
      v-if="
        [
          '7233878387998067011',
          '7233878387998067012',
          '7233878387998067078',
          '7233878387998067079',
          '7233878387998067385',
          '7233878387998067386',
          '7233878387998067375',
          '7233878387998067073',
          '7233878387998067382'
        ].includes(packageProductsData.id)
      "
    >
      <view class="op-flex-xy-center op-flex-between op-flex-wrap">
        <view
          class="package-products__pattern-item-v2 op-m-b-lg"
          v-for="(packageItem, packageIndex) in packageProductsData.extractedInfoList"
          :key="packageIndex"
        >
          <ProductsItemV2 :productsData="packageItem" padding="0" background="transparent"></ProductsItemV2>
        </view>
        <!-- 用来占位的 -->
        <view
          class="package-config__tabs-item flex-item-hide"
          v-for="otherItem in 3 - (packageProductsData.extractedInfoList.length % 3 || 3)"
          :key="otherItem"
        ></view>
      </view>
      <view v-if="showPrice" class="package-detail__upgrade-price weiyu">{{ packageProductsData.businessInfo.packageName }}</view>
    </view>
    <view v-else>
      <view
        class="package-products__pattern-item op-flex-y-center op-m-b-lg"
        v-for="(packageItem, packageIndex) in packageProductsData.extractedInfoList"
        :key="packageIndex"
      >
        <ProductsItem :productsData="packageItem" padding="0"></ProductsItem>
      </view>
      <view v-if="showPrice" class="package-detail__upgrade-price weiyu">{{ packageProductsData.businessInfo.packageName }}</view>
    </view>
  </view>
</template>

<script>
// 套餐-产品组合 组件
import { handlePath, objectToStyle } from '@/utils/tools'

// 套餐-产品组件V1
import ProductsItem from '@/pages-price-package/cupboard/package-detail/components/products-item'
// 套餐-纯产品组件2
import ProductsItemV2 from '@/pages-price-package/cupboard/package-detail/components/products-item-v2'

export default {
  components: { ProductsItem, ProductsItemV2 },
  props: {
    // 套餐-纯产品组合数据
    packageProductsData: {
      type: Object,
      default: null
    },
    // 背景颜色
    bgColor: {
      type: String,
      default: '#fff'
    },
    // 是否显示价格
    showPrice: {
      type: Boolean,
      default: true
    },
    // 内边距
    padding: {
      type: String,
      default: '20rpx 20rpx 0'
    }
  },
  data() {
    return {}
  },
  computed: {
    packageProductsItemCustomStyle() {
      return objectToStyle({
        padding: this.padding,
        paddingTop: this.showPrice ? '70rpx' : '20rpx',
        backgroundColor: this.bgColor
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
  .package-products__pattern-item-v2 {
    width: calc((100% - 48rpx) / 3);
  }
}
</style>
