<template>
  <view>
    <view class="statistics_container op-flex-column">
      <sl-navbar :showSearchBtn="false" :showBackBtn="false" :showHomeBtn="false"></sl-navbar>
      <view class="op-flex-1 container-bg op-flex-column" v-if="!isGroup">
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
        <view class="statistics-head-line op-flex op-flex-between op-flex-y-center" v-if="currentTabType !== 'report'">
          <view>数据更新时间：{{ formatDate(new Date(), 'yyyy-MM-dd HH:00') }}</view>
          <view class="line-icon" @click="showTips = true" v-if="['board', 'analyze', 'ranking'].includes(currentTabType)">
            <u-icon name="info-circle-fill" size="16"></u-icon>
            <text class="line-icon-text">口径说明</text>
          </view>
        </view>
        <view class="drop-select-container" v-if="currentTabType !== 'report'">
          <DropSelect @monthConfirm="monthConfirm" :type="currentTabType" :curDate="monthValue" :selectIds="selectIds"></DropSelect>
        </view>

        <view class="statistics-content op-flex-1">
          <scroll-view style="height: 100%" scroll-y="true">
            <CustomerBoard
              v-if="currentTabType === 'board'"
              :monthValue="monthValue"
              :dateRangeDate="dateRangeDate"
              @selectIdsList="selectIdsList"
            ></CustomerBoard>
            <CustomerAnalyze
              v-else-if="currentTabType === 'analyze'"
              :monthValue="monthValue"
              :dateRangeDate="dateRangeDate"
              @selectIdsList="selectIdsList"
            ></CustomerAnalyze>
            <MonthReport v-else-if="currentTabType === 'report'" :monthValue="monthValue" :dateRangeDate="dateRangeDate"></MonthReport>
            <Ranking v-else-if="currentTabType === 'ranking'" :monthValue="monthValue" :dateRangeDate="dateRangeDate"></Ranking>
          </scroll-view>
        </view>
      </view>

      <view class="op-flex-1 container-bg op-flex-column" v-else>
        <view class="statistics-content op-flex-1">
          <scroll-view style="height: 100%" scroll-y="true">
            <MonthReport :monthValue="monthValue" :dateRangeDate="dateRangeDate"></MonthReport>
          </scroll-view>
        </view>
      </view>

      <view id="safeBottomCustomer" class="safe-bottom-customer"></view>
      <sl-b-charging-mask></sl-b-charging-mask>
      <sl-tabbar type="statistics"></sl-tabbar>
    </view>
    <u-popup :show="showTips" mode="center" @close="showTips = false" round="12rpx" zIndex="999999" :safeAreaInsetBottom="false">
      <view class="tips_dialog">
        <view v-if="currentTabType === 'board'">
          <view class="explain-box-line">潜客：所选时间段内，累计新增的潜客数量汇总。</view>
          <view class="explain-box-line">客户：所选时间段内，累计新增的客户数量汇总。</view>
          <view class="explain-box-line">订金客户：所选的时间段内，客户转化为订金客户的数量汇总。</view>
          <view class="explain-box-line">合同客户：所选的时间段内，客户转化为合同客户的数量汇总。</view>
          <view class="explain-box-line">收款金额：所选的时间段内，累计产生的收款记录的金额汇总（含退款）。</view>
          <view class="explain-box-line">合同金额：所选的时间段内，服务单完成的合同签订的合同金额汇总。</view>
          <view class="explain-box-line">客单值：所选的时间段内，总合同金额/总合同客户数</view>
        </view>
        <view v-else-if="currentTabType === 'analyze'">
          <view class="explain-box-line">新增客户数：所选时间段内，累计新增的客户数量汇总。</view>
          <view class="explain-box-line">跟进客户数：所选时间段内，有跟进记录的客户数量汇总。</view>
          <view class="explain-box-line">进店客户数：所选的时间段内，客户标记为进店客户的数量汇总。</view>
          <view class="explain-box-line">量尺客户数：所选时间段内，完成量尺任务的客户的数量汇总。</view>
          <view class="explain-box-line">方案客户数：所选时间段内，完成出设计图任务或caxa方案绑定的客户的数量汇总。</view>
          <view class="explain-box-line">意向客户数：所选的时间段内，客户状态标记为意向客户的数量汇总。</view>
          <view class="explain-box-line">订金客户数：所选的时间段内，客户转化为订金客户的数量汇总。</view>
          <view class="explain-box-line">合同客户数：所选的时间段内，客户转化为合同客户的数量汇总。</view>
          <view class="explain-box-line">下单客户数：所选时间段内，完成传单的客户的数量汇总。</view>
        </view>
        <view v-else-if="currentTabType === 'ranking'">
          <view class="explain-box-line">1. 门店排行：按门店的合同业绩高低进行排名</view>
          <view class="explain-box-line">（1）合同业绩：所选的时间段内，归属为该门店客户的服务单完成合同签订的合同金额汇总。</view>
          <view class="explain-box-line">（2）客户数：所选的时间段内，归属为该门店的客户数量汇总。</view>
          <view class="explain-box-line">（3）潜客数：所选的时间段内，归属为该门店的潜客数量汇总。</view>
          <view class="explain-box-line">（4）转定数：所选的时间段内，归属为该门店的客户转化为订金客户的数量汇总。</view>
          <view class="explain-box-line">2. 导购排行：取岗位为导购的人员的合同业绩进行排名</view>
          <view class="explain-box-line">（1）合同业绩：所选的时间段内，归属为该导购客户的服务单完成合同签订的合同金额汇总。</view>
          <view class="explain-box-line">（2）客户数：所选的时间段内，归属为该导购的客户数量汇总。</view>
          <view class="explain-box-line">（3）潜客数：所选的时间段内，跟进为该导购的潜客数量汇总。</view>
          <view class="explain-box-line">（4）转定数：所选的时间段内，归属为该导购的客户转化为订金客户的数量汇总。</view>
          <view class="explain-box-line">3. 设计师排行：取岗位为设计师/网销设计师的人员的合同业绩进行排名</view>
          <view class="explain-box-line">（1）合同业绩：所选的时间段内，归属为该设计师客户的服务单完成合同签订的合同金额汇总。</view>
          <view class="explain-box-line">（2）客户数：所选的时间段内，归属为该设计师的客户数量汇总。</view>
          <view class="explain-box-line">（3）量尺数：所选的时间段内，归属为该设计师的客户完成量尺任务的客户数量汇总。</view>
          <view class="explain-box-line">（4）方案数：所选的时间段内，归属为该设计师的客户完成设计图任务或者方案绑定的客户数量汇总。</view>
        </view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import env from '@/utils/env'
import { formatDate, handlePath } from '@/utils/tools'

import DropSelect from './components/drop-select'
import CustomerBoard from './components/customer-board'
import CustomerAnalyze from './components/customer-analyze'
import MonthReport from './components/month-report'
import Ranking from './components/ranking'

import { mapGetters } from 'vuex'

export default {
  components: { DropSelect, CustomerBoard, CustomerAnalyze, MonthReport, Ranking },

  data() {
    return {
      imgSrc: `${env.ossUrl}/MTDS/sale-tool-frontend/images/statistics/statistics-bg.jpg`,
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
          name: '客户分析',
          tabType: 'analyze',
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
      dateRangeDate: '',
      monthValue: '3',
      showTips: false,
      selectIds: []
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    isGroup() {
      const orgNo = this.userInfo?.orgNo || ''
      return orgNo.toLocaleUpperCase() === 'OPPEIN.COM'
    },
    isShowData() {
      return ['S000044', 'S003116'].includes(this.userInfo?.orgNo)
    }
  },
  mounted() {
    // 系统管理员、职业经理人、老板 显示月度简报
    const positionsTyes = (this.userInfo?.positionList || []).map((e) => e.type)
    const positionIncludes = ['sysmanager', 'ZhiYiJiLiRen', 'LaoBan']
    const positionVerify = !!positionsTyes.filter((item) => positionIncludes.includes(item))?.length
    if (positionVerify) {
      this.tabsList.push({
        name: '月度简报',
        tabType: 'report',
        isLoad: false,
        badge: {
          value: 0,
          absolute: true,
          offset: [0, -5],
          bgColor: 'red'
        }
      })
    }
  },

  methods: {
    handlePath,
    formatDate,
    monthConfirm(params) {
      this.monthValue = params.monthValue
      this.dateRangeDate = params.dateRange
    },
    handleClickTabs(item) {
      this.currentTabType = item.tabType
      this.selectIds = []
      this.monthValue = '3'
    },
    selectIdsList(ids) {
      this.selectIds = ids
    }
  }
}
</script>
<style lang="scss" scoped>
.statistics_container {
  height: 100vh;

  .safe-bottom-customer {
    /* 兼容 iOS < 11.2 */
    height: calc(50px + constant(safe-area-inset-bottom));
    /* 兼容 iOS >= 11.2 */
    height: calc(50px + env(safe-area-inset-bottom));
  }
  .container-bg {
    position: relative;
    overflow: hidden;
    height: 100%;
  }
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
.tips_dialog {
  width: 600rpx;
  padding: 40rpx;
  font-size: 28rpx;
  color: #666666;
  .explain-box-line {
    margin-bottom: 10rpx;
  }
}
</style>
