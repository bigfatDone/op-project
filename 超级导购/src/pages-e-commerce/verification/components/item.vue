<template>
  <view class="card op-bg-fff op-m-b-20 op-p-20" @click="goToDetal">
    <view class="op-flex op-flex-between card-title">
      <view>拍付平台：{{ item.platform }}</view>
      <view class="card-status">{{ item.orderStatus }}</view>
    </view>
    <view class="op-flex op-flex-y-center op-flex-items-baseline op-flex-between op-p-t-sm">
      <view>
        <view class="op-flex op-flex-y-center op-m-y-sm">
          <sl-icon name="kehuxinxi" color="#999" size="15"></sl-icon>
          <view class="op-p-l-sm">{{ item.name }}</view>
        </view>
        <view class="op-flex op-flex-y-center">
          <sl-icon name="dianhua" color="#999" size="15"></sl-icon>
          <view class="op-p-l-sm">{{ item.phone }}</view>
        </view>
      </view>
      <view>
        <view class="op-m-y-sm card-brand" v-if="item.brandName">{{ item.brandName }}</view>
        <view class="card-category" v-if="item.categoryName">{{ item.categoryName }}</view>
      </view>
    </view>
    <view class="op-p-y-sm">订单号：{{ item.orderNum }}</view>
    <view>付款时间：{{ formatDate(item.payTime, 'yyyy-MM-dd HH:mm:ss') }}</view>
  </view>
</template>
<script>
import { formatDate } from '@/utils/tools'

export default {
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    isChecked: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {}
  },
  computed: {},
  methods: {
    formatDate: formatDate,
    goToDetal() {
      if (this.isChecked) {
        return
      }
      this.$jumpTo({ name: 'pages-e-commerce-verification-detail', params: { id: this.item.id } })
    }
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
</style>
<style lang="scss" scoped>
.card {
  // margin: 20rpx;
  border-radius: 20rpx;
  font-size: 28rpx;
  &-title {
    padding: 10rpx 0 20rpx 0;
    border-bottom: 1rpx solid #eee;
  }
  &-brand {
    border-radius: 8rpx;
    border: 1rpx solid #f59a23;
    color: #f59a23;
    font-size: 24rpx;
    width: 130rpx;
    text-align: center;
  }
  &-category {
    border-radius: 8rpx;
    border: 1rpx solid #628efd;
    color: #628efd;
    font-size: 24rpx;
    width: 130rpx;
    text-align: center;
  }
  &-status {
    color: #628efd;
  }
}
</style>
