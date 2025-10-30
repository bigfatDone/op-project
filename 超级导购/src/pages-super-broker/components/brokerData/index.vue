<template>
  <view class="broker-data-container op-flex-column">
    <view class="head-bg"></view>
    <view class="head-tabs">
      <sl-u-tabs
        :list="tabsList"
        :inactiveStyle="{ fontSize: '32rpx', fontWeight: 600, color: '#fff', opacity: 0.5 }"
        :activeStyle="{ fontSize: '33rpx', fontWeight: 600, color: '#fff', transform: 'scale(1.1)' }"
        lineColor="#fff"
        :current="currentTabIndex"
        @click="handleClickTabs"
        :scrollable="false"
      ></sl-u-tabs>
    </view>
    <view class="statistics-head-line op-flex op-flex-between op-flex-y-center">
      <view>数据更新时间：{{ formatDate(new Date(), 'yyyy-MM-dd HH:00') }}</view>
      <view class="line-icon" @click="showTips = true">
        <u-icon name="info-circle-fill" size="16"></u-icon>
        <text class="line-icon-text">口径说明</text>
      </view>
    </view>
    <view class="drop-select-container op-flex-xy-center">
      <sl-drop-down-select
        title="本月"
        :list="monthList"
        v-model="monthValue"
        class="op-flex op-p-r-10"
        titleSize="28"
        headBgColor="transparent"
      ></sl-drop-down-select>
    </view>
    <view class="statistics-content op-flex-1">
      <scroll-view id="scrollContent" :style="scrollContentStyle" scroll-y="true">
        <CustomerBoard v-if="currentTabType === 'board'" :time="monthValue" />
        <Ranking v-else-if="currentTabType === 'ranking'" :time="monthValue" />
      </scroll-view>
      <view id="safeBottomCustomer" class="safe-bottom-customer"></view>
    </view>
    <u-popup :show="showTips" @close="showTips = false" mode="center" round="12rpx" zIndex="999999" :safeAreaInsetBottom="false">
      <view class="tips-dialog">
        <view>
          <view class="explain-box-line">新增客户数：所选时间段内，累计新增的客户数量汇总。</view>
          <view class="explain-box-line">跟进客户数：所选时间段内，有跟进记录的客户数量汇总。</view>
          <view class="explain-box-line">进店客户数：所选的时间段内，客户标记为进店客户的数量汇总。</view>
          <view class="explain-box-line">意向客户数：所选的时间段内，客户状态标记为意向客户的数量汇总。</view>
          <view class="explain-box-line">订金客户数：所选的时间段内，客户转化为订金客户的数量汇总。</view>
          <view class="explain-box-line">合同客户数：所选的时间段内，客户转化为合同客户的数量汇总。</view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { formatDate, objectToStyle } from '@/utils/tools'
import CustomerBoard from './components/CustomerBoard.vue'
import Ranking from './components/Ranking.vue'

export default {
  components: { CustomerBoard, Ranking },
  data() {
    return {
      currentTabIndex: 0,
      currentTabType: 'board',
      tabsList: [
        {
          name: '客户看板',
          tabType: 'board',
          isLoad: false,
          badge: {
            value: 0,
            absolute: true,
            offset: [0, -5],
            bgColor: 'red'
          }
        },
        {
          name: '龙虎榜',
          tabType: 'ranking',
          isLoad: false,
          badge: {
            value: 0,
            absolute: true,
            offset: [0, -5],
            bgColor: 'red'
          }
        }
      ],
      monthList: [
        { label: '今日', value: 'TODAY', checked: false },
        { label: '本周', value: 'WEEK', checked: false },
        { label: '本月', value: 'MONTH', checked: false },
        { label: '本季', value: 'QUARTER', checked: false },
        { label: '本年', value: 'YEAR', checked: false }
      ],
      monthValue: 'MONTH',
      scrollContentStyle: 'height: calc(100vh - 314px)',
      showTips: false,
      oldValue: 'MONTH'
    }
  },

  watch: {
    monthValue(val, oldVal) {
      if (!val) {
        this.monthValue = oldVal
      }
    }
  },

  methods: {
    formatDate,
    objectToStyle,
    handleClickTabs(item) {
      this.currentTabType = item.tabType
    },
    initStart() {
      this.$nextTick(async () => {
        const scrollContentRect = await this.$u.getRect('#scrollContent')
        const scrollContentTop = scrollContentRect?.top || 0
        const safeBottomCustomerRect = await this.$u.getRect('#safeBottomCustomer')
        const safeBottomHeight = safeBottomCustomerRect?.height || 0
        this.scrollContentStyle = objectToStyle({
          height: `calc(100vh - (${scrollContentTop + safeBottomHeight}px)`
        })
      })
    }
  },

  mounted() {
    this.initStart()
  }
}
</script>

<style lang="scss" scoped>
.broker-data-container {
  position: relative;
  .head-bg {
    position: absolute;
    top: 0;
    left: 0;
    height: 346rpx;
    width: 100%;
    background-image: linear-gradient(0deg, #f1f3f5 0%, #2478ff 100%);
    filter: blur(0);
  }
  .head-tabs {
    width: 100%;
    position: relative;
    padding: 2rpx 0 10rpx;
  }
  .statistics-head-line {
    position: relative;
    padding: 24rpx;
    font-size: 24rpx;
    color: #666;
    background: rgba(238, 255, 249, 0.2);
    .line-icon {
      display: flex;
      align-items: center;
      .line-icon-text {
        margin-left: 8rpx;
      }
    }
  }
  .drop-select-container {
    position: relative;
    background: rgba(255, 255, 255, 0.5);
    border-radius: 0 0 24rpx 24rpx;
    padding: 10rpx 0;
    z-index: 2;
  }
  .statistics-content {
    overflow: hidden;
    position: relative;
  }
}

.tips-dialog {
  width: 600rpx;
  padding: 40rpx;
  font-size: 28rpx;
  color: #666666;
  .explain-box-line {
    margin-bottom: 10rpx;
  }
}

.safe-bottom-customer {
  /* 兼容 iOS < 11.2 */
  height: calc(50px + constant(safe-area-inset-bottom));
  /* 兼容 iOS >= 11.2 */
  height: calc(50px + env(safe-area-inset-bottom));
}
</style>
