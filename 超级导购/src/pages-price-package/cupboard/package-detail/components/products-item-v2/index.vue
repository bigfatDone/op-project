<template>
  <view
    class="package-detail__products-item package-detail__selected-box"
    :style="{ background: bgColor, border: border }"
    v-if="productsData"
  >
    <slot name="addBtn"></slot>
    <view class="products__pattern-item op-flex-y-center op-flex-column" @click="toProductsDetail()">
      <view class="products__pattern-item-image op-flex-x-center">
        <sl-image-custom
          :lazyLoad="true"
          :src="handlePath(productsData.businessInfo.coverImg, 720)"
          mode="aspectFit"
          width="180rpx"
          height="180rpx"
          radius="12rpx"
          bgColor="#fff"
        ></sl-image-custom>
      </view>
      <view class="op-flex-x-center">
        <view class="products__pattern-item-name op-nowrap">
          {{ productsData.businessInfo.skuName }}
        </view>
      </view>

      <view class="package-detail__selected op-flex op-flex-end op-flex-items-end" v-if="active">
        <view class="package-detail__selected-icon">
          <sl-icon name="case-xuanze" color="#fff" size="20" bold></sl-icon>
        </view>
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
      default: '#fff'
    },
    // 边框
    border: {
      type: String,
      default: '1px solid #E7E7E7'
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
.package-detail__products-item {
  border-radius: 8px;
  position: relative;
  .products__pattern-item-image {
    width: 180rpx;
    height: 180rpx;
    border-radius: 12px;
  }
  .products__pattern-item-name {
    background: #e08656;
    border-radius: 0 17rpx 0 17rpx;
    margin-bottom: 14rpx;
    font-size: 18rpx;
    font-weight: 400;
    color: #ffffff;
    text-align: center;
    line-height: 1;
    padding: 10rpx;
    display: inline-block;
    margin-top: 10rpx;
  }
}
</style>
