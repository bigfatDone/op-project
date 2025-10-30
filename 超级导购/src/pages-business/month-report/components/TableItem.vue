<template>
  <view class="table-item">
    <view class="table-item-title">{{ config.title }}{{ share ? 3 : config.ranking }}</view>
    <view class="table-item-content" v-if="share">
      <view v-for="(li, key) in list" :key="key">
        <view class="table-item-tabs">
          <view class="detail-grou-tabs-tab active">{{ key }}级商场</view>
        </view>
        <view class="table-item-table op-m-b-20">
          <view class="table-item-table-header">
            <view :class="index ? 'th' : 'th1'" v-for="(item, index) in config.head" :key="index">{{ item }}</view>
          </view>
          <view class="table-item-table-body">
            <template v-if="li && li.length">
              <template v-for="(item, index) in li">
                <view class="tr" :key="index" v-if="index < 3 || (show && index > 3)">
                  <view class="td1">{{ index + 1 }}</view>
                  <view class="td">{{ item.orgName }}</view>
                  <view class="td">{{ item.marketRank }}</view>
                  <view class="td">{{ item.salesName }}</view>
                  <view class="td">{{ item.count || item.useProportion }}</view>
                </view>
              </template>
            </template>
            <view class="op-p-b-20" v-else>
              <u-empty text="暂无数据" mode="list"></u-empty>
            </view>
          </view>
        </view>
      </view>
    </view>
    <view class="table-item-content" v-else>
      <view class="table-item-tabs">
        <view class="detail-grou-tabs-tab" :class="{ active: current === 'A' }" @click="current = 'A'">A级商场</view>
        <view class="detail-grou-tabs-tab" :class="{ active: current === 'B' }" @click="current = 'B'">B级商场</view>
        <view class="detail-grou-tabs-tab" :class="{ active: current === 'C' }" @click="current = 'C'">C级商场</view>
      </view>
      <view class="table-item-table">
        <view class="table-item-table-header">
          <view :class="index ? 'th' : 'th1'" v-for="(item, index) in config.head" :key="index">{{ item }}</view>
        </view>
        <view class="table-item-table-body">
          <template v-if="list[current] && list[current].length">
            <template v-for="(item, index) in list[current]">
              <view class="tr" :key="index" v-if="index < 3 || (show && index > 3)">
                <view class="td1">{{ index + 1 }}</view>
                <view class="td">{{ item.orgName }}</view>
                <view class="td">{{ item.marketRank }}</view>
                <view class="td">{{ item.salesName }}</view>
                <view class="td">{{ item.count || item.useProportion }}</view>
              </view>
            </template>
          </template>
          <view class="op-p-b-20" v-else>
            <u-empty text="暂无数据" mode="list"></u-empty>
          </view>
        </view>
        <view class="table-item-table-footer" @click="show = !show" v-if="list[current] && list[current].length > 3">
          {{ show ? '收起' : '展开更多' }}&nbsp;&nbsp;
          <u-icon :name="show ? 'arrow-up' : 'arrow-down'" color="#4481fb" size="24rpx"></u-icon>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
export default {
  props: {
    share: {
      type: Boolean,
      default: false
    },
    config: {
      type: Object,
      default: () => {}
    },
    ranking: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      show: false,
      current: 'A',
      list: {
        A: [],
        B: [],
        C: []
      }
    }
  },
  mounted() {
    console.log(this.ranking)
    this.ranking.forEach((item) => {
      this.list[item.orgType].push(item)
    })
    console.log('list', this.list)
  }
}
</script>
<style lang="scss" scoped>
.table-item {
  .table-item-title {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    min-width: 230rpx;
    white-space: nowrap;
    height: 68rpx;
    line-height: 68rpx;
    padding: 0 24rpx;
    box-sizing: border-box;
    border-radius: 0 0 22rpx 22rpx;
    background: #ff9d45;
    font-weight: 600;
    font-size: 32rpx;
    text-align: center;
    color: #ffffff;
  }
  .table-item-content {
    .tips {
      padding: 0 24rpx 24rpx;
      font-weight: 400;
      font-size: 22rpx;
      color: #666666;
    }
    .table-item-data {
      .table-item-item {
        width: calc((100% - 24rpx) / 2);
      }
    }
    .table-item-tabs {
      display: flex;
      align-items: center;
      justify-content: space-around;
      .detail-grou-tabs-tab {
        background: #e1e7f3;
        border-radius: 50rpx;
        padding: 12rpx 36rpx;
        color: #666;
      }
      .active {
        background: #4481fb;
        color: #fff;
      }
    }
    .table-item-table {
      border: 1rpx solid #e9ecf3;
      border-radius: 16rpx;
      margin-top: 24rpx;
      .table-item-table-header {
        background: #f2f6fd;
        display: flex;
        align-items: center;
        justify-content: space-around;
        padding: 16rpx 0;
        color: #666;
        font-size: 28rpx;
        border-bottom: 1rpx solid #e9ecf3;
        text-align: center;
        .th1 {
          width: 80rpx;
        }
        .th {
          flex: 1;
        }
      }
      .table-item-table-body {
        color: #333;
        font-size: 24rpx;
        .tr {
          padding: 16rpx 0;
          display: flex;
          align-items: center;
          justify-content: space-around;
          text-align: center;
          border-bottom: 1rpx solid #e9ecf3;
          .td1 {
            width: 80rpx;
          }
          .td {
            flex: 1;
          }
        }
      }
      .table-item-table-footer {
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24rpx;
        padding: 16rpx;
        color: #4481fb;
      }
    }
  }
}
</style>
