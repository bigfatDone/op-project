<template>
  <view>
    <view v-if="monthReportInfo.sgMarketMonthReportsAverage" class="detail-group-item item-full op-flex-y-center op-m-b-lg">
      <view class="op-flex-y-center item-count">
        <sl-image-custom
          width="80rpx"
          height="80rpx"
          radius="80rpx"
          bgColor="transparent"
          :src="handlePath(`${imageOssPath}${item.icon}`, 100)"
        ></sl-image-custom>
        <view class="op-m-l-lg">
          <view class="title">{{ item.name }}</view>
          <view class="count" v-if="item.name.includes('金额')">
            {{ handleCountUnit(monthReportInfo[item.valueKey] || 0) }}
          </view>
          <view class="count" v-else :style="{ fontSize: handleTextStyle(monthReportInfo[item.valueKey] || 0) + 'rpx' }">
            {{ monthReportInfo[item.valueKey] || 0 }}
          </view>
        </view>
      </view>
      <view class="op-font-26 op-flex-1">
        <view class="title chain-title">月环比</view>
        <view class="chain-content op-flex-y-center">
          <view
            class="op-m-r-sm"
            :class="{ 'chain-up': monthReportInfo[item.chainKey] > 0, 'chain-down': monthReportInfo[item.chainKey] < 0 }"
          >
            {{ Math.abs(monthReportInfo[item.chainKey]) || 0 }}{{ monthReportInfo[item.chainKey] === 0 ? '' : '%' }}
          </view>
          <sl-image-custom
            v-if="monthReportInfo[item.chainKey] !== 0"
            width="16rpx"
            height="20rpx"
            bgColor="transparent"
            :showLoading="false"
            :lazyLoad="false"
            :src="handlePath(`${imageOssPath}/${monthReportInfo[item.chainKey] > 0 ? 'chain-up' : 'chain-down'}.png`, 100)"
          ></sl-image-custom>
        </view>
      </view>
      <view class="op-text-center">
        <view class="title">
          {{ monthReportInfo.sgMarketMonthReportsAverage.marketRank }}市场均值
          <span class="iconfont icon-yiwen op-m-l-sm" @click="clickAverage"></span>
        </view>
        <view class="count count-average">
          {{ handleCountUnit(monthReportInfo.sgMarketMonthReportsAverage[item.averageKey]) }}
        </view>
      </view>
    </view>
    <view v-else class="detail-group-item op-flex op-m-b-lg">
      <sl-image-custom
        width="80rpx"
        height="80rpx"
        radius="80rpx"
        bgColor="transparent"
        :src="handlePath(`${imageOssPath}${item.icon}`, 100)"
      ></sl-image-custom>
      <view class="op-m-l-lg">
        <view class="title">{{ item.name }}</view>
        <view
          class="count"
          v-if="item.name.includes('金额')"
          :style="{ fontSize: handleTextStyle(handleCountUnit(monthReportInfo[item.valueKey] || 0)) + 'rpx' }"
        >
          {{ handleCountUnit(monthReportInfo[item.valueKey] || 0) }}
        </view>
        <view class="count" v-else :style="{ fontSize: handleTextStyle(monthReportInfo[item.valueKey] || 0) + 'rpx' }">
          {{ monthReportInfo[item.valueKey] || 0 }}
        </view>
        <view class="op-flex-y-center op-flex-wrap op-font-24 op-color-333">
          <view class="op-m-r-sm">月环比</view>
          <view class="op-flex-y-center">
            <view
              class="op-m-r-sm"
              :class="{ 'chain-up': monthReportInfo[item.chainKey] > 0, 'chain-down': monthReportInfo[item.chainKey] < 0 }"
            >
              {{ Math.abs(monthReportInfo[item.chainKey]) || 0 }}{{ monthReportInfo[item.chainKey] === 0 ? '' : '%' }}
            </view>
            <sl-image-custom
              v-if="monthReportInfo[item.chainKey] !== 0"
              width="16rpx"
              height="20rpx"
              bgColor="transparent"
              :showLoading="false"
              :lazyLoad="false"
              :src="handlePath(`${imageOssPath}/${monthReportInfo[item.chainKey] > 0 ? 'chain-up' : 'chain-down'}.png`, 100)"
            ></sl-image-custom>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools'
import env from '@/utils/env'
import { handleCountUnit, handleTextStyle } from './index.js'
import { Alert } from '@/utils/dialog'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/month-report/detail`
export default {
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    monthReportInfo: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      imageOssPath
    }
  },
  methods: {
    handlePath,
    // 转换金额单位
    handleCountUnit,
    // 转换文字大小
    handleTextStyle,
    clickAverage() {
      Alert(
        `本次统计的${this.monthReportInfo.sgMarketMonthReportsAverage.marketRank}市场均值取值为
        ${this.monthReportInfo.sgMarketMonthReportsAverage.belongMarketClassifyName}`
      )
    }
  }
}
</script>
<style lang="scss" scoped>
.detail-group-item {
  padding: 24rpx 0 24rpx 24rpx;
  border-radius: 18rpx;
  background: #e8f6fd;
  box-sizing: border-box;
  .item-count {
    margin-right: 25rpx;
    width: 260rpx;
  }
  .count {
    margin-bottom: 16rpx;
    font-weight: 700;
    font-size: 32rpx;
    color: #4481fb;
    line-height: 1;
  }
  .title {
    margin-bottom: 16rpx;
    font-weight: 400;
    font-size: 26rpx;
    color: #020202;
    line-height: 1;
    .icon-yiwen {
      font-size: 28rpx;
    }
  }
}
.chain-up {
  color: #f10000;
}
.chain-down {
  color: #15d35c;
}
.item-full {
  padding: 24rpx;
  .chain-title {
    color: #333;
  }
  .chain-content {
    line-height: 1;
  }
  .count {
    margin-bottom: 0;
  }
  .count-average {
    font-size: 32rpx;
    color: #ff9d45;
  }
}
</style>
