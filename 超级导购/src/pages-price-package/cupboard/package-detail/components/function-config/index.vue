<template>
  <view class="package-detail__function-config package-detail__card op-m-t-50 op-p-x-lg">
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
        <view class="package-detail__head-title">功能增配</view>
      </view>
    </view>

    <view class="special-offer__content">
      <view class="special-offer__tabs op-flex-xy-center op-flex-between op-flex-wrap">
        <view
          v-for="(specialOfferItem, specialOfferIndex) in packageColumnList"
          :key="specialOfferIndex"
          class="special-offer__tabs-item"
          :class="{ 'special-offer__tabs-item--active': currentSpecialOfferIndex === specialOfferIndex }"
          :style="{ fontSize: calculateFontSize(specialOfferItem.name) }"
          @click="handleClickSpecialOffer(specialOfferIndex)"
        >
          {{ specialOfferItem.columnName }}
        </view>
        <!-- 用来占位的 -->
        <view
          class="special-offer__tabs-item flex-item-hide"
          v-for="otherItem in 3 - (packageColumnList.length % 3 || 3)"
          :key="otherItem"
        ></view>
      </view>
      <view class="special-offer__products op-flex-xy-center op-flex-between op-flex-wrap">
        <view
          class="products-item op-flex-xy-center op-flex-wrap"
          v-for="(productItem, productIndex) in packageColumnList[currentSpecialOfferIndex].businessInfoList"
          :key="productIndex"
        >
          <ProductsItemV3
            :productsData="productItem"
            :showPrice="true"
            bgColor="transparent"
            :active="(selectedBusinessIdsData['chanpinzengpei'] || []).includes(productItem.businessId)"
          >
            <view slot="addBtn">
              <view class="package-detail__item-btn-add op-flex-xy-center" @click="handleClickProductsItem(productItem)">
                <view class="package-detail__item-btn-bg">
                  <sl-icon
                    v-if="(selectedBusinessIdsData['chanpinzengpei'] || []).includes(productItem.businessId)"
                    name="jian"
                    color="red"
                    size="18"
                  ></sl-icon>
                  <sl-icon v-else name="jia" color="#ff8845" size="18"></sl-icon>
                </view>
              </view>
            </view>
          </ProductsItemV3>
        </view>
        <!-- 用来占位的 -->
        <view
          class="products-item flex-item-hide"
          v-for="otherItem in 2 - (packageColumnList[currentSpecialOfferIndex].businessInfoList.length % 2 || 2)"
          :key="otherItem"
        ></view>
      </view>
    </view>
  </view>
</template>

<script>
import { imageConfig } from '@/pages-price-package/static/config'
import { handlePathV2 } from '@/utils/tools'

// 套餐-产品组件V3
import ProductsItemV3 from '@/pages-price-package/cupboard/package-detail/components/products-item-v3'
export default {
  components: { ProductsItemV3 },
  props: {
    // 栏目配置
    packageColumnList: {
      type: Array,
      default: () => []
    },
    // 已选数据
    selectedBusinessIdsData: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      imageConfig,
      // 当前选择产品下标
      currentSpecialOfferIndex: 0
    }
  },
  methods: {
    // 处理路径
    handlePath(path, size = 1024) {
      // let pro = false
      // if (this.options.businessType === 'DESIGN_CASE' || this.options.businessType === 'TEMPLATE_CASE') {
      //   pro = true
      // }
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '24rpx'
      if (str && str.length > 6) {
        fontSize = '22rpx'
      }
      if (str && str.length > 8) {
        fontSize = '18rpx'
      }
      return fontSize
    },
    // 切换特惠产品
    handleClickSpecialOffer(specialOfferIndex) {
      this.currentSpecialOfferIndex = specialOfferIndex
    },
    // 点击增配产品
    handleClickProductsItem(productItem) {
      const oneItem = this.packageColumnList[this.currentSpecialOfferIndex]

      // 从上到下的完整链路ID 例如[门板升级,尊享版,超晶板C级,宣纸白]
      const ids = [oneItem.id, productItem.id]
      const uniqueType = 'chanpinzengpei'
      const _item = this.$deepClone(productItem)
      // 当前产品对应的唯一类型
      _item.uniqueType = uniqueType
      // 当前产品所属的栏目ID
      _item.columnId = _item.packageColumnId
      // 当前产品所属的栏目ID
      _item.ids = ids

      // 判断是否已选 再次点击则删除
      const isSelected = (this.selectedBusinessIdsData[uniqueType] || []).includes(_item.businessId)
      if (isSelected) {
        this.$emit('handleRemoveData', _item)
        return
      }

      this.$emit('handleAddData', _item)
    }
  }
}
</script>
<style lang="scss" scoped>
.package-detail__function-config {
  position: relative;
  min-height: 200rpx;
  .special-offer__content {
    padding-top: 60rpx;
  }
  .special-offer__tabs-item {
    background: #eeeeee;
    font-size: 24rpx;
    font-weight: 400;
    color: #6a6056;
    height: 60rpx;
    line-height: 60rpx;
    margin-top: 16rpx;
    width: calc((100% - 32rpx) / 3);
    text-align: center;
    border-radius: 4rpx;
    &--active {
      background: #fdd4be;
      color: #ce5e20;
    }
  }
  .special-offer__products {
    .products-item {
      position: relative;
      width: calc((100% - 24rpx) / 2);
      box-sizing: border-box;
      margin-top: 24rpx;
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
}
</style>
