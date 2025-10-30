<template>
  <view class="package-detail__products-item package-detail__selected-box" :style="productsItemV1CustomStyle" v-if="productsData">
    <slot name="addBtn"></slot>
    <view class="products__pattern-item op-flex-y-center">
      <view class="products__pattern-item-image" @click="toProductsDetail()">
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
      <view class="products__pattern-item-right">
        <view class="products__pattern-item-name">
          {{ productsData.businessInfo.skuName }}
        </view>
        <view
          class="products__pattern-item-description"
          v-for="(descItem, descIndex) in getDescriptionList(productsData.businessInfo.skuDescribe)"
          :key="descIndex"
        >
          {{ descItem }}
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
// 产品 组件
import { handlePath, objectToStyle } from '@/utils/tools'
import { getDescriptionList } from '@/pages-price-package/static/config'

export default {
  props: {
    // 套餐-纯产品组合数据
    productsData: {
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
    // 内边距
    padding: {
      type: String,
      default: '20rpx'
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
    productsItemV1CustomStyle() {
      return objectToStyle({
        background: this.bgColor,
        padding: this.padding,
        border: this.border
      })
    }
  },
  methods: {
    getDescriptionList,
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
  .products__pattern-item {
    padding-bottom: 24rpx;
    &:last-child {
      padding-bottom: 0;
    }
  }
  .products__pattern-item-image {
    width: 180rpx;
    height: 180rpx;
    border-radius: 12px;
    margin-right: 24rpx;
  }
  .products__pattern-item-right {
    min-height: 180rpx;
  }
  .products__pattern-item-name {
    background: #e08656;
    border-radius: 0 17rpx 0 17rpx;
    margin-bottom: 14rpx;
    font-size: 24rpx;
    font-weight: 400;
    color: #ffffff;
    text-align: center;
    line-height: 1;
    padding: 10rpx 20rpx 10rpx 10rpx;
    display: inline-block;
  }
  .products__pattern-item-description {
    font-size: 20rpx;
    font-weight: 400;
    color: #6a6056;
    padding-left: 20rpx;
    position: relative;
    &::after {
      content: '';
      position: absolute;
      left: 0;
      top: 10rpx;
      width: 8rpx;
      height: 8rpx;
      background: #6a6056;
      border-radius: 8rpx;
    }
  }
}
</style>
