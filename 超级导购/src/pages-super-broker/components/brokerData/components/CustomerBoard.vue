<template>
  <view class="customer-board-container">
    <!-- 数据概况 -->
    <view class="data-card">
      <view class="card-title">数据概览</view>
      <view class="card-content">
        <view class="data-item" v-for="(item, index) in blockList" :key="index">
          <view class="item-title">{{ summarizeData[item.key] || 0 }}</view>
          <view class="item-content">{{ item.name }}</view>
        </view>
      </view>
    </view>
    <!-- 客户转化看板 -->
    <view class="data-card">
      <view class="card-title">客户转化看板</view>
      <view class="card-table">
        <view class="table-head op-m-t-base op-flex op-flex-y-center">
          <view class="table-column spec-column">合作渠道</view>
          <view class="table-column">新增</view>
          <view class="table-column">进店</view>
          <view class="table-column">订金</view>
          <view class="table-column">合同</view>
        </view>

        <view class="table-content" v-if="dataList.length">
          <view class="table-content-raw" v-for="(item, index) in dataList" :key="index">
            <view class="op-flex op-flex-y-center">
              <view class="table-column spec-column cell">{{ item.channelModeName }}</view>
              <view class="table-column cell">{{ item.newReportsCount }}</view>
              <view class="table-column cell">{{ item.storeVisitsCount }}</view>
              <view class="table-column cell">{{ item.depositNodesCount }}</view>
              <view class="table-column cell">{{ item.contractNodesCount }}</view>
            </view>
          </view>
        </view>

        <view v-if="!loading && !dataList.length" class="op-p-b-lg">
          <u-empty mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  props: {
    time: {
      type: String,
      default: 'MONTH'
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  watch: {
    time() {
      this.initData()
    }
  },
  data() {
    return {
      summarizeData: {
        brokerRegisterCount: 0,
        reportCustomerCount: 0,
        validCustomerCount: 0,
        rewardCustomerCount: 0,
        rewardAmount: 0
      },
      blockList: [
        {
          name: '中介注册数',
          key: 'brokerRegisterCount'
        },
        {
          name: '报备客户数',
          key: 'reportCustomerCount'
        },
        {
          name: '有效客户数',
          key: 'validCustomerCount'
        },
        {
          name: '奖励客户数',
          key: 'rewardCustomerCount'
        },
        {
          name: '奖励金额',
          key: 'rewardAmount'
        }
      ],
      dataList: [],
      loading: false
    }
  },
  methods: {
    initData() {
      this.getCustomerSummarize()
      this.getCustomerTransform()
    },
    async getCustomerSummarize() {
      const params = {
        time: this.time,
        orgId: this?.userInfo?.orgId
      }
      try {
        const { status, data } = await this.$http('broker/customerDataSummarize', params)
        if (!status) {
          return
        }
        this.summarizeData = data
      } catch (error) {
        console.error('error', error)
      }
    },
    async getCustomerTransform() {
      this.loading = true
      const params = {
        time: this.time,
        orgId: this?.userInfo?.orgId
      }
      try {
        const { status, data } = await this.$http('broker/customerTransform', params)
        this.loading = false
        if (!status) {
          return
        }
        this.dataList = data
      } catch (error) {
        this.loading = false
        console.error('error', error)
      }
    }
  },
  mounted() {
    this.initData()
  }
}
</script>

<style lang="scss" scoped>
.customer-board-container {
  padding: 24rpx;
  box-sizing: border-box;
  .table-content-raw {
    border-bottom: 2rpx solid #f3f3f3;
  }
  .table-head {
    width: 100%;
    height: 86rpx;
    background: #f8faff;
  }
  .table-column {
    width: 22%;
    padding: 24rpx 0;
    font-size: 24rpx;
    color: #666666;
    text-align: center;
    &.spec-column {
      width: 32%;
    }
    &.cell {
      color: #333333;
    }
  }
}
.data-card {
  background: #fff;
  border-radius: 16rpx;
  margin-bottom: 24rpx;
  padding: 24rpx;
  .card-title {
    font-size: 32rpx;
    font-weight: 600;
    color: #333;
  }
  .card-content {
    display: flex;
    flex-wrap: wrap;
    margin-top: 24rpx;
    .data-item {
      width: 33.333%;
      text-align: center;
      padding: 28rpx 0;
      .item-title {
        font-size: 36rpx;
        color: #333;
        font-weight: 600;
      }
      .item-content {
        font-size: 24rpx;
        color: #666;
        margin-top: 12rpx;
      }
    }
  }
}
</style>
