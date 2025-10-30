<template>
  <view
    class="package-detail__products-item-v3 package-detail__selected-box"
    :style="{ background: bgColor, padding: padding, border: border }"
    v-if="productsData"
  >
    <slot name="addBtn"></slot>
    <template v-if="productsData.businessType === 'package'">
      <view class="products-item__name-box op-flex-xy-center">
        <view class="products-item__name op-nowrap-2">{{ productsData.businessInfo.packageName }}</view>
      </view>
      <view class="op-flex-xy-center op-p-t-lg" @click="toProductsDetail()">
        <view v-for="(extractedItem, extractedIndex) in productsData.extractedInfoList" :key="extractedIndex">
          <sl-image-custom
            :src="handlePath(extractedItem.businessInfo.coverImg, 250)"
            mode="aspectFit"
            width="150rpx"
            height="200rpx"
            radius="12rpx"
            bgColor="transparent"
          ></sl-image-custom>
        </view>
      </view>
    </template>
    <template v-else>
      <view class="products-item__name-box op-flex-xy-center">
        <view class="products-item__name op-nowrap-2">{{ productsData.businessInfo.skuName }}</view>
      </view>
      <view class="op-flex-xy-center op-p-t-lg" @click="toProductsDetail()">
        <sl-image-custom
          :src="handlePath(productsData.businessInfo.coverImg, 250)"
          mode="aspectFit"
          width="200rpx"
          height="200rpx"
          radius="12rpx"
          bgColor="transparent"
        ></sl-image-custom>
      </view>
    </template>
    <view class="op-flex-x-center op-flex-between op-p-t-lg" v-if="showPrice">
      <view class="op-flex op-flex-column op-flex-end">
        <view class="products-item__original-price">
          {{ productsData.businessInfo.skuReferencePrice || productsData.businessInfo.referencePrice }}元
        </view>
      </view>
      <view class="op-flex op-flex-column op-flex-end">
        <view class="products-item__current-price">
          {{ productsData.businessInfo.skuCurrentPrice || productsData.businessInfo.price }}
          <text class="unit">元</text>
        </view>
      </view>
    </view>

    <view class="package-detail__selected op-flex op-flex-end op-flex-items-end" v-if="active">
      <view class="package-detail__selected-icon">
        <sl-icon name="case-xuanze" color="#fff" size="20" bold></sl-icon>
      </view>
    </view>
  </view>
</template>

<script>
// 产品 组件2
import { handlePath } from '@/utils/tools'

export default {
  props: {
    // 套餐-纯产品数据
    productsData: {
      type: Object,
      default: null
    },
    // 背景颜色
    bgColor: {
      type: String,
      default: '#f1efef'
    },
    // 边框
    border: {
      type: String,
      default: '1px solid #E7E7E7'
    },
    // 内边距
    padding: {
      type: String,
      default: '20rpx'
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
  methods: {
    // 处理路径
    handlePath(path, size = 1024) {
      return handlePath(path, size)
    },
    // 跳转到产品详情
    async toProductsDetail() {
      const businessId = this.productsData?.businessId
      if (!businessId) {
        return
      }
      const { status, data } = await this.$http('pricePackage/getPackagesProductDetail', { skuId: businessId })
      if (!status) {
        return
      }
      const productInfo = data?.detail || {}
      const routeName = 'material-good-things-detail'
      const params = {
        businessType: productInfo.businessType || productInfo.type,
        biType: productInfo.biType || '',
        marketClassify: productInfo?.marketClassify || ''
      }
      params.articleId = productInfo.id
      params.categoryId = productInfo.categoryId

      this.$jumpTo({
        name: routeName,
        params: params
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.package-detail__products-item-v3 {
  .products-item {
    position: relative;
    width: calc((100% - 24rpx) / 2);
    border-radius: 12rpx;
    padding: 20rpx;
    box-sizing: border-box;
    margin-top: 24rpx;
    border: 1px solid #f1efef;
  }
  .products-item__name-box {
    background: #e08656;
    min-height: 40rpx;
    width: 200rpx;
    padding: 8rpx 10rpx;
    border-radius: 0 17rpx 0 0;
  }
  .products-item__name {
    font-size: 20rpx;
    font-weight: 400;
    color: #ffffff;
    line-height: 1;
    text-align: center;
  }
  .products-item__original-price {
    font-size: 24rpx;
    font-weight: 400;
    text-decoration: line-through;
    color: #6a6056;
    opacity: 0.6;
    line-height: 1;
  }
  .products-item__current-price {
    font-size: 48rpx;
    font-weight: 600;
    color: #e08656;
    margin-left: 14rpx;
    line-height: 40rpx;
    .unit {
      font-size: 24rpx;
      font-weight: 400;
      line-height: 1;
    }
  }
}
</style>
