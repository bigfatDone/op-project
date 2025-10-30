<template>
  <view class="config-detail" :style="{ padding: padding }" v-if="list.length">
    <view class="package-detail__module-title">
      <span class="package-detail__module-title--left"></span>
      详细配置
      <span class="package-detail__module-title--right"></span>
    </view>
    <view class="config-detail__table op-m-t-lg">
      <view class="table-item op-flex op-flex-between" v-for="(item, index) in list" :key="index">
        <view class="table-item__title op-flex-y-center">{{ item.businessInfo.configName }}</view>
        <view class="table-item__text op-flex-y-center op-flex-1">{{ item.businessInfo.configValue }}</view>
      </view>
    </view>
  </view>
</template>
<script>
export default {
  props: {
    list: {
      type: Array,
      default: () => []
    },
    padding: {
      type: String,
      default: '63rpx 24rpx 54rpx'
    }
  }
}
</script>
<style scoped lang="scss">
.config-detail {
  padding: 63rpx 24rpx 54rpx;

  .config-detail__embellish {
    font-size: 40rpx;
    font-weight: 300;
    color: #edcba9;
    &:first-child {
      padding-right: 20rpx;
    }
    &:last-child {
      padding-left: 20rpx;
    }
  }
  .config-detail__table {
    border-radius: 10rpx;
    border: 1px solid rgba(162, 136, 110, 0.4);
    .table-item {
      border-bottom: 0;
      line-height: 50rpx;

      &:last-child {
        .table-item__title,
        .table-item__text {
          border-bottom: 0;
        }
      }
    }
    .table-item__title {
      width: 160rpx;
      padding-left: 12rpx;
      box-sizing: border-box;
      background: rgba(132, 71, 46, 0.43);
      border-bottom: 1px solid rgba(162, 136, 110, 0.4);
      font-size: 22rpx;
      font-weight: 400;
      color: #fff3eb;
    }
    .table-item__text {
      padding: 0 24rpx;
      box-sizing: border-box;
      background: #84472e;
      border-left: 1px solid rgba(162, 136, 110, 0.4);
      border-bottom: 1px solid rgba(162, 136, 110, 0.4);
      font-size: 23rpx;
      font-weight: 400;
      color: #b99d8d;
    }
  }
}
</style>
