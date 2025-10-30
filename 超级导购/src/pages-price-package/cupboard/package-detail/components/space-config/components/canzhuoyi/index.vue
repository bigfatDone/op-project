<template>
  <view class="pages-price-package__canzhuoyi-package">
    <view v-for="(canZhuoyiItem, canZhuoyiIndex) in packageData.businessInfoList" :key="canZhuoyiIndex">
      <view class="canzhuoyi-package__head op-flex-y-center">
        <view class="canzhuoyi-package__head-title op-flex-1">
          {{ canZhuoyiItem.businessInfo.packageName }}
        </view>
        <view class="op-flex-y-center">
          <view class="canzhuoyi-package__head-price">{{ canZhuoyiItem.businessInfo.price }}元</view>
          <view class="canzhuoyi-package__head-reference-price op-flex op-flex-items-baseline">
            <view>{{ canZhuoyiItem.businessInfo.referencePrice }}</view>
            <view class="unit">元</view>
          </view>
        </view>

        <view class="package-detail__item-btn-add op-flex-xy-center" @click="handleClickAddItem(canZhuoyiItem, canZhuoyiIndex)">
          <view class="package-detail__item-btn-bg">
            <sl-icon
              v-if="(selectedBusinessIdsData['canzhuoyi'] || []).includes(canZhuoyiItem.businessId)"
              name="jian"
              color="red"
              size="18"
            ></sl-icon>
            <sl-icon v-else name="jia" color="#ff8845" size="18"></sl-icon>
          </view>
        </view>
      </view>

      <view class="package-detail__selected-box">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :src="handlePath(canZhuoyiItem.businessInfo.coverImageList[0].path)"
          bgColor="transparent"
          width="100%"
          mode="widthFix"
          radius="12rpx"
        ></sl-image-custom>

        <view
          class="package-detail__selected op-flex op-flex-end op-flex-items-end"
          v-if="(selectedBusinessIdsData['canzhuoyi'] || []).includes(canZhuoyiItem.businessId)"
        >
          <view class="package-detail__selected-icon">
            <sl-icon name="case-xuanze" color="#fff" size="20" bold></sl-icon>
          </view>
        </view>
      </view>

      <view
        class="canzhuoyi-package__tag op-flex-y-center op-flex-wrap"
        v-if="canZhuoyiItem.extractedDescribeList[0].businessInfo.configValue"
      >
        <view
          class="tag-item"
          v-for="(item, index) in getDescriptionList(canZhuoyiItem.extractedDescribeList[0].businessInfo.configValue)"
          :key="index"
        >
          {{ item }}
        </view>
      </view>

      <view class="canzhuoyi-package__info" v-if="toogleMore">
        <view class="op-m-t-lg" v-for="(item, index) in canZhuoyiItem.extractedInfoList" :key="index">
          <ProductsItem :productsData="item"></ProductsItem>
        </view>
      </view>

      <view class="products-item__tips op-flex-xy-center op-p-t-lg" @click="handleToogleMore()">
        <view style="margin-right: 5rpx">{{ toogleMore ? '收起' : '查看' }}套餐详情</view>
        <u-icon :name="toogleMore ? 'arrow-up' : 'arrow-down'" color="#D99148" size="13"></u-icon>
      </view>
    </view>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import { getDescriptionList } from '@/pages-price-package/static/config'

// 套餐-产品组件V1
import ProductsItem from '@/pages-price-package/cupboard/package-detail/components/products-item'

export default {
  components: { ProductsItem },
  props: {
    // 套餐详情
    packageData: {
      type: Object,
      default: () => {
        return {}
      }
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
      // 展示更多数据
      toogleMore: false,
      // 已选数据 唯一类型map数据
      selectedData: {}
    }
  },
  methods: {
    getDescriptionList,
    // 处理路径
    handlePath(path, size = 1024) {
      return handlePath(path, size)
    },
    // 查看更多数据
    handleToogleMore() {
      this.toogleMore = !this.toogleMore
    },

    // 点击添加数据
    handleClickAddItem(canZhuoyiItem) {
      const _item = this.$deepClone(canZhuoyiItem)
      // 当前产品对应的唯一类型
      const uniqueType = 'canzhuoyi'
      // 从上到下的完整链路ID 例如[门板升级,尊享版,超晶板C级,宣纸白]
      let ids = []
      ids = [_item.id]
      _item.ids = ids
      _item.uniqueType = uniqueType
      // 当前产品所属的栏目ID
      _item.columnId = _item.packageColumnId

      // 判断是否已选 再次点击则删除
      const isSelected = (this.selectedBusinessIdsData[uniqueType] || []).includes(_item.businessId)
      if (isSelected) {
        this.$emit('handleRemoveData', _item)
      } else {
        this.$emit('handleAddData', _item)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.pages-price-package__canzhuoyi-package {
  .products-item__tips {
    text-align: center;
    font-size: 28rpx;
    font-weight: 400;
    color: #e08656;
  }
  .canzhuoyi-package__head {
    position: relative;
    height: 60rpx;
    background: linear-gradient(90deg, #e08656, #ffffff);
    border-radius: 5rpx;
    padding-left: 18rpx;
    margin: 24rpx 0;
    .canzhuoyi-package__head-title {
      font-size: 26rpx;
      font-weight: 600;
      color: #ffffff;
    }
    .canzhuoyi-package__head-price {
      font-size: 24rpx;
      font-weight: 400;
      font-style: italic;
      text-decoration: line-through;
      color: #979797;
      margin-right: 16rpx;
    }
    .canzhuoyi-package__head-reference-price {
      font-size: 48rpx;
      font-weight: 600;
      font-style: italic;
      color: #e08656;
      .unit {
        font-size: 24rpx;
        font-weight: 600;
        font-style: italic;
        color: #979797;
      }
    }
  }
  .canzhuoyi-package__tag {
    .tag-item {
      background: #e3e3e3;
      border-radius: 5rpx;
      font-size: 24rpx;
      font-weight: 400;
      color: #5a5a5a;
      line-height: 48rpx;
      text-align: center;
      margin-right: 16rpx;
      margin-top: 16rpx;
      padding: 0 16rpx;
      &:last-child {
        margin-right: 0;
      }
    }
  }
}
</style>
