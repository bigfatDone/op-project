<template>
  <view class="announcement-change-history">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view class="history-list op-p-lg">
      <view class="history-item" v-for="(item, index) in historyList" :key="index">
        <view class="op-flex op-flex-y-center op-flex-between">
          <view class="item-title" :class="{ 'item-title-red': item.AlterationType === '名称变更' }">{{ item.AlterationType }}</view>
          <view class="item-time">{{ item.AlterationTime.substring(0, 10).replace(/-/g, '/') }}</view>
        </view>
        <view class="item-content op-m-t-lg">{{ item.AlterationContent || '' }}</view>
      </view>
    </view>
  </view>
</template>
<script>
import { stringify } from 'qs'
import { uniRequestPromise } from '@/utils/uniapi'
import env from '@/utils/env'
export default {
  data() {
    return {
      historyList: [
        // {
        //   AlterationType: '名称变更',
        //   AlterationTime: '2025/07/07',
        //   AlterationContent: '新增渠道“工程零售2025年7月1日:拟淘汰，停止接单'
        // },
        // {
        //   AlterationType: '淘汰变更',
        //   AlterationTime: '2025/07/07',
        //   AlterationContent: '新增渠道“工程零售2025年7月1日'
        // }
      ]
    }
  },
  methods: {
    async getHistoryList() {
      const params = {
        ProductTypeUCCodes: this.query.uCCodes.split(','),
        SpuCode: this.query.productCode
      }
      this.$showLoading()
      // 获取历史变更列表
      const { Data } = await uniRequestPromise({
        url: `${env.plmGateway}/Xfmc/GetSpuAlterations?${stringify(params, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      this.$hideLoading()
      if (Data && Data.length) {
        this.historyList = Data
      }
    }
  },
  onLoad(query) {
    this.query = query
    this.getHistoryList()
  }
}
</script>
<style lang="scss" scoped>
.announcement-change-history {
  .history-list {
    .history-item {
      width: 100%;
      background: #ffffff;
      border-radius: 16rpx;
      padding: 36rpx 24rpx;
      box-sizing: border-box;
      margin-bottom: 24rpx;
      .item-title {
        background: #81a4fd;
        border-radius: 6rpx;
        padding: 8rpx 20rpx;
        font-weight: 400;
        font-size: 24rpx;
        color: #ffffff;
        &.item-title-red {
          background: #ff0000;
        }
      }
      .item-time {
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
      }
      .item-content {
        font-weight: 400;
        font-size: 28rpx;
        color: #333333;
      }
    }
  }
}
</style>
