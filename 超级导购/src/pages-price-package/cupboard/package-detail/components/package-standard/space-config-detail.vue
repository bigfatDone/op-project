<template>
  <view class="space-config-detail" :style="{ padding: padding }" v-if="list.length">
    <view class="space-config-detail__title op-flex-xy-center">详细配置</view>
    <view class="space-config-detail__table op-m-t-lg">
      <view class="table-item op-flex op-flex-between" v-for="(item, index) in _list" :key="index">
        <template>
          <view class="table-item__title op-flex-y-center">{{ item.configName }}</view>
        </template>
        <view class="table-item__text op-flex-1">
          <view v-for="(descItem, descIndex) in getDescriptionList(item.configValue)" :key="descIndex">
            {{ descItem }}
          </view>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { getDescriptionList } from '@/pages-price-package/static/config'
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
  },
  computed: {
    _list() {
      const mapData = this.list.reduce((prev, next) => {
        if (!prev[next.businessInfo.configName]) {
          prev[next.businessInfo.configName] = {
            configName: next.businessInfo.configName,
            configValue: next.businessInfo.configValue + '\n'
          }
        } else {
          prev[next.businessInfo.configName].configValue += `${next.businessInfo.configValue}\n`
        }
        return prev
      }, {})
      return Object.keys(mapData).reduce((prev, next) => {
        prev.push({
          configName: next,
          configValue: mapData[next].configValue
        })
        return prev
      }, [])
    }
  },
  methods: {
    getDescriptionList
  }
}
</script>
<style scoped lang="scss">
.space-config-detail {
  padding: 63rpx 24rpx 54rpx;
  .space-config-detail__title {
    text-align: center;
    font-size: 24rpx;
    font-weight: 400;
    color: #6a6056;
  }
  .space-config-detail__table {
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
      padding: 0 12rpx;
      padding-left: 12rpx;
      text-align: left;
      box-sizing: border-box;
      background: #ebe4dc;
      border-bottom: 1px solid rgba(162, 136, 110, 0.4);
      font-size: 22rpx;
      font-weight: 400;
      color: #6a6056;
      &.hide-border-bottom {
        border-bottom: none;
      }
    }
    .table-item__text {
      padding: 0 24rpx;
      box-sizing: border-box;
      background: #f4f4f3;
      border-left: 1px solid rgba(162, 136, 110, 0.4);
      border-bottom: 1px solid rgba(162, 136, 110, 0.4);
      font-size: 23rpx;
      font-weight: 400;
      color: #6a6056;
    }
  }
}
</style>
