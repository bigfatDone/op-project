<template>
  <view class="contract-view op-bg-fff op-flex op-flex-between op-flex-items-center" @click="goToDetail">
    <view class="card-title">合同内容</view>
    <view class="op-flex op-flex-items-baseline">
      <view class="op-p-r-sm">
        <u-text text="查看" color="#999" size="12"></u-text>
      </view>
      <view>
        <u-icon name="arrow-right" size="12"></u-icon>
      </view>
    </view>
  </view>
</template>
<script>
export default {
  props: {
    taskId: {
      type: String,
      default: ''
    },
    orderId: {
      type: String,
      default: ''
    },
    checkedServiceOrder: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {}
  },
  methods: {
    transformCheckedServiceOrder(checkedServiceOrder) {
      return checkedServiceOrder.map((item) => ({
        brand: item.brand,
        brandName: item.brandName,
        category: item.category,
        categoryName: item.categoryName,
        orderId: item.orderId
      }))
    },
    goToDetail() {
      const brandCategoryList = this.transformCheckedServiceOrder(this.checkedServiceOrder)
      this.$jumpTo({
        name: 'standard-process-contract',
        params: {
          taskId: this.taskId,
          orderId: this.orderId,
          operateType: 'detail',
          showForwardToCustomerBtn: false,
          brandCategoryList: JSON.stringify(brandCategoryList)
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.contract-view {
  margin: 16rpx 26rpx 0;
  border-radius: 12rpx;
  padding: 24rpx;
}
.card-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  line-height: 48rpx;
}
</style>
