<template>
  <view class="package-detail__famous-products package-detail__card op-m-t-50 op-p-x-lg">
    <view class="package-detail__head">
      <view class="package-detail__head-bg op-flex-xy-center">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="imageConfig.pricePackageTitleGg"
          bgColor="transparent"
          width="390rpx"
          height="100rpx"
        ></sl-image-custom>
        <view class="package-detail__head-title">名品加价购</view>
      </view>
    </view>
    <view class="famous-products__head-add op-flex-xy-center" @click="handleAddProduct()">
      <view style="margin-right: 5rpx">
        <sl-icon name="jia" color="#ff8845" size="18"></sl-icon>
      </view>
      添加名品
    </view>

    <view class="famous-products__content" v-if="famousProductsList.length">
      <view v-for="(productItem, productIndex) in famousProductsList" :key="productIndex" class="famous-products__item">
        <view class="famous-products__item-group op-flex-xy-center op-flex-between">
          <view class="op-flex-1 op-flex-xy-center op-flex-between">
            <view class="famous-products__item-label">产品名称</view>
            <view class="famous-products__item-value op-flex-1">
              <!-- {{ productItem.name }} -->
              <u-input
                placeholder="请输入产品名称"
                border="none"
                clearable
                v-model="productItem.name"
                :fontSize="12"
                maxlength="20"
                :customStyle="fontStyle"
                :placeholderStyle="fontStyle"
                inputAlign="right"
                color="#6a6056"
              ></u-input>
            </view>
          </view>
          <view class="famous-products__item-select op-m-l-10" @click="handleSelect(productIndex)">选择</view>
        </view>
        <view class="famous-products__item-group op-flex-xy-center op-flex-between">
          <view class="famous-products__item-label">原价</view>
          <view class="famous-products__item-value">
            <!-- {{ productItem.originalprice }} -->
            <u-input
              placeholder="请输入原价"
              border="none"
              clearable
              v-model="productItem.originalprice"
              type="number"
              :fontSize="12"
              maxlength="10"
              :customStyle="fontStyle"
              :placeholderStyle="fontStyle"
              inputAlign="right"
              color="#6a6056"
            ></u-input>
          </view>
        </view>
        <view class="famous-products__item-group op-flex-xy-center op-flex-between">
          <view class="famous-products__item-label">现价</view>
          <view class="famous-products__item-value">
            <!-- {{ productItem.currentPrice }} -->
            <u-input
              placeholder="请输入现价"
              border="none"
              clearable
              v-model="productItem.currentPrice"
              type="number"
              :fontSize="12"
              maxlength="10"
              :customStyle="fontStyle"
              :placeholderStyle="fontStyle"
              inputAlign="right"
              color="#6a6056"
            ></u-input>
          </view>
        </view>

        <view class="package-detail__item-btn-add remove op-flex-xy-center" @click="handleRemoveProduct(productIndex)">
          <view class="package-detail__item-btn-bg">
            <sl-icon name="jian" color="red" size="18"></sl-icon>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { imageConfig } from '@/pages-price-package/static/config'
// 名品加购配置
const famousProductsConfig = {
  name: '', // 产品名称
  originalprice: '', // 原价
  currentPrice: '' // 现价
}
export default {
  props: {
    // 栏目配置
    packageColumnList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      imageConfig,
      // 名品加购列表
      famousProductsList: [],
      currentIndex: 0,
      // 表单提示样式
      fontStyle: {
        'font-size': '26rpx',
        'font-weight': 400,
        'line-height': 1
      }
    }
  },
  computed: {
    businessInfo() {
      return this.packageColumnList[0]
    }
  },
  mounted() {
    if (!this.famousProductsList.length) {
      this.handleAddProduct()
    }
  },
  methods: {
    // 添加名品
    handleAddProduct() {
      this.famousProductsList.push(this.$deepClone(famousProductsConfig))
    },
    // 删除名品
    handleRemoveProduct(index) {
      this.famousProductsList.splice(index, 1)
    },
    handleSelect(index) {
      this.currentIndex = index
      this.$jumpTo('cupboard-product-list')
    },
    // 选择产品
    selectProduct(productData) {
      const extendInfoJson = productData?.extendInfoJson || {}
      const price = extendInfoJson?.price || 0
      const famousProductsList = this.$deepClone(this.famousProductsList)
      famousProductsList[this.currentIndex] = {
        name: productData.name,
        originalprice: price,
        currentPrice: ''
      }
      this.famousProductsList = famousProductsList
    },
    // 提供给父组件设置名品加价数据
    setProductDataList(productsData) {
      const content = productsData?.productData?.content || [famousProductsConfig]
      this.famousProductsList = content
    },
    // 提供给父组件获取名品加价数据
    getProductDataList() {
      let valid = true
      const _famousProductsList = this.famousProductsList.reduce((prev, next) => {
        const { name, originalprice, currentPrice } = next
        if (name && originalprice && currentPrice) {
          prev.push(next)
        } else if (!name && !originalprice && !currentPrice) {
          // 同时不存在则判定为无添加 所以不处理 主要为了排除校验问题
        } else {
          valid = false
        }
        return prev
      }, [])
      return {
        productData: {
          businessId: '',
          columnId: this.businessInfo.id,
          businessType: 'famous_product',
          content: _famousProductsList
        },
        valid,
        message: '请检查名品加购是否填写完整'
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.package-detail__famous-products {
  position: relative;
  min-height: 200rpx;
  .famous-products__head-add {
    font-size: 30rpx;
    font-weight: 400;
    color: #e08656;
    position: absolute;
    right: 10rpx;
    top: 10rpx;
  }
  .famous-products__content {
    padding: 84rpx 0 0;
    .famous-products__item {
      padding: 24rpx;
      background: #ececec;
      border-radius: 12rpx;
      margin-top: 20rpx;
      position: relative;
      &:first-child {
        margin-top: 0;
      }
    }
    .famous-products__item-group {
      border-bottom: 1rpx solid #bfbfbf;
      &:last-child {
        border-bottom: 0;
      }
      padding: 24rpx 0;
    }
    .famous-products__item-label {
      width: 120rpx;
      font-size: 26rpx;
      font-weight: 600;
      line-height: 1;
      color: #6a6056;
    }
    .famous-products__item-value {
      font-size: 28rpx;
      font-weight: 400;
      line-height: 1;
      color: #6a6056;
      margin-left: 12rpx;
    }
    .famous-products__item-select {
      font-size: 28rpx;
      font-weight: 600;
      line-height: 1;
      color: #e08656;
    }
  }
}
</style>
