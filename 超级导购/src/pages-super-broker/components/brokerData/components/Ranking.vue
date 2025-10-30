<template>
  <view class="ranking-container">
    <view class="data-card">
      <view class="op-flex op-flex-between op-flex-y-center op-p-r-20">
        <view class="title-left">
          <sl-u-tabs
            :list="tabsList"
            :inactiveStyle="{ fontSize: '28rpx', color: '#333333' }"
            :activeStyle="{ fontSize: '28rpx', color: '#4378FF' }"
            :navStyle="{ padding: '0 4px', height: '44px' }"
            :itemStyle="{ padding: '0 4px', height: '44px' }"
            :current="currentTabIndex"
            @click="handleClickTabs"
            :scrollable="false"
          ></sl-u-tabs>
        </view>
        <view class="title-right">{{ dateRange }}</view>
      </view>

      <view class="card-content">
        <view class="table-head op-m-t-base op-flex op-flex-y-center">
          <view class="table-column order-column">排名</view>
          <view class="table-column spec-column" :class="{ 'broker-column': currentTabType === 'broker' }">
            {{ tabsList[currentTabIndex].name.substr(0, 2) }}
          </view>
          <view class="table-column" v-for="(item, index) in columnList" :key="index">
            <view class="table-col" @click="handleSort(item.sortField, sortParams.sortOrder)">
              <view class="table-label">{{ item.label }}</view>
              <u-icon
                :name="sortParams.sortField === item.sortField && sortParams.sortOrder === 'desc' ? 'arrow-up-fill' : 'arrow-down-fill'"
                :color="sortParams.sortField === item.sortField ? '#4378FF' : '#bfbfbf'"
                size="8"
              />
            </view>
          </view>
        </view>

        <view class="table-content" v-if="rankList.length">
          <view class="table-content-raw" v-for="(item, index) in rankList" :key="index">
            <view class="op-flex op-flex-y-center">
              <view :class="['table-column', 'default', 'order-column', [0, 1, 2].includes(index) ? 'order-column-bg' : '']">
                <sl-image-custom
                  v-if="[0, 1, 2].includes(index)"
                  width="100%"
                  height="100%"
                  mode="widthFix"
                  bgColor="transparent"
                  :lazyLoad="false"
                  :src="handlePath(`${imageOssPath}/statistics-${index + 1}.png`, 350)"
                ></sl-image-custom>
                <view v-else>{{ index + 1 }}</view>
              </view>
              <view class="table-column default spec-column" :class="{ 'broker-column': currentTabType === 'broker' }">
                {{ item.aggregationName }}
              </view>
              <view class="table-column default" v-if="currentTabType !== 'broker'">{{ item.brokerRegisterCount }}</view>
              <view class="table-column default">{{ item.reportCustomerCount }}</view>
              <view class="table-column default">{{ item.validCustomerCount }}</view>
              <view class="table-column default">{{ item.contractAmount }}</view>
            </view>
          </view>
        </view>

        <view class="op-p-b-lg" v-if="!loading && !rankList.length">
          <u-empty mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { handlePath, formatDate } from '@/utils/tools'
import env from '@/utils/env'
import { mapGetters } from 'vuex'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/statistics`
const tableColumn = [
  { label: '中介注册(次)', sortField: 'brokerRegisterCount', showTab: ['shop', 'person'] },
  { label: '报备客户(次)', sortField: 'reportCustomerCount', showTab: ['shop', 'person', 'broker'] },
  { label: '有效客户(次)', sortField: 'validCustomerCount', showTab: ['shop', 'person', 'broker'] },
  { label: '合同业绩(万)', sortField: 'contractAmount', showTab: ['shop', 'person', 'broker'] }
]

export default {
  props: {
    time: {
      type: String,
      default: 'MONTH'
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    dateRange() {
      return this.getDateRange()
    }
  },
  watch: {
    time() {
      this.initData()
    }
  },
  data() {
    return {
      imageOssPath,
      tabsList: [
        { name: '门店排行', type: 'shop' },
        { name: '导购排行', type: 'person' },
        { name: '中介排行', type: 'broker' }
      ],
      currentTabIndex: 0,
      currentTabType: 'shop',
      rankList: [],
      loading: false,
      sortParams: {
        sortField: 'brokerRegisterCount',
        sortOrder: 'desc'
      },
      columnList: tableColumn
    }
  },

  methods: {
    handlePath,
    handleClickTabs(item) {
      this.currentTabType = item.type
      this.currentTabIndex = item.index
      this.columnList = tableColumn.filter((row) => row.showTab.includes(item.type))
      if (item.type === 'broker' && this.sortParams.sortField === 'brokerRegisterCount') this.sortParams.sortField = 'reportCustomerCount'
      this.initData()
    },
    initData() {
      const apiData = {
        shop: 'storeRanking',
        person: 'shoppingGuideRanking',
        broker: 'brokerRanking'
      }
      const params = Object.assign(
        {
          time: this.time,
          orgId: this?.userInfo?.orgId
        },
        this.sortParams
      )
      this.loading = true
      this.$http(`broker/${apiData[this.currentTabType]}`, params)
        .then((res) => {
          const { status, data } = res
          this.loading = false
          if (!status) {
            return
          }
          this.rankList = data
        })
        .catch((err) => {
          this.loading = false
          console.error('error', err)
        })
    },
    handleSort(sortField = 'brokerRegisterCount', sortOrder = 'desc') {
      if (sortField === this.sortParams.sortField) {
        this.sortParams.sortOrder = sortOrder === 'asc' ? 'desc' : 'asc'
      } else {
        this.sortParams.sortOrder = 'desc'
        this.sortParams.sortField = sortField
      }
      this.initData()
    },
    getDateRange() {
      //当前日期
      const now = new Date()
      //今天本周的第几天
      const nowDayOfWeek = now.getDay()
      //当前日
      const nowDay = now.getDate()
      //当前月
      const nowMonth = now.getMonth()
      //当前年
      let nowYear = now.getYear()
      nowYear += nowYear < 2000 ? 1900 : 0 //

      // 获取本日
      function getToday() {
        return formatDate(now, 'yyyy/MM/dd')
      }

      //获得本季度的开端月份
      function getQuarterStartMonth() {
        let quarterStartMonth = 0
        if (nowMonth < 3) {
          quarterStartMonth = 0
        }
        if (2 < nowMonth && nowMonth < 6) {
          quarterStartMonth = 3
        }
        if (5 < nowMonth && nowMonth < 9) {
          quarterStartMonth = 6
        }
        if (nowMonth > 8) {
          quarterStartMonth = 9
        }
        return quarterStartMonth
      }
      //获得本周的开端日期
      function getWeekStartDate() {
        const weekStartDate = new Date(nowYear, nowMonth, nowDay - nowDayOfWeek + 1)
        return formatDate(weekStartDate, 'yyyy/MM/dd')
      }
      //获得本月的开端日期
      function getMonthStartDate() {
        const monthStartDate = new Date(nowYear, nowMonth, 1)
        return formatDate(monthStartDate, 'yyyy/MM/dd')
      }

      //获得本季度的开端日期
      function getQuarterStartDate() {
        const quarterStartDate = new Date(nowYear, getQuarterStartMonth(), 1)
        return formatDate(quarterStartDate, 'yyyy/MM/dd')
      }

      // 获得本年开始日期
      function getYearStartDate() {
        const yearStartDate = new Date(nowYear, 0, 1)
        return formatDate(yearStartDate, 'yyyy/MM/dd')
      }

      const typeMap = {
        TODAY: getToday,
        WEEK: getWeekStartDate,
        MONTH: getMonthStartDate,
        QUARTER: getQuarterStartDate,
        YEAR: getYearStartDate
      }

      return typeMap[this.time]() + '~' + getToday()
    }
  },

  mounted() {
    this.initData()
  }
}
</script>

<style lang="scss" scoped>
.ranking-container {
  padding: 24rpx;
  box-sizing: border-box;
  .data-card {
    background: #fff;
    border-radius: 16rpx;
    margin-bottom: 24rpx;
    .title-right {
      font-size: 22rpx;
      font-weight: 400;
      color: #999;
    }
  }
  .card-content {
    .table-head {
      width: 100%;
      height: 86rpx;
      background: #f8faff;
    }
    .table-content-raw {
      border-bottom: 2rpx solid #f3f3f3;
    }
    .table-column {
      flex: 1;
      padding: 22rpx 4rpx;
      box-sizing: border-box;
      font-size: 24rpx;
      color: #666666;
      text-align: center;

      .table-col {
        width: 100%;
        text-align: center;
        display: flex;
        justify-content: center;
      }

      &.spec-column {
        flex: none;
        width: 150rpx;
      }
      &.broker-column {
        flex: none;
        width: 230rpx;
      }
      &.order-column {
        flex: none;
        width: 80rpx;
        font-weight: 600;
      }
      &.order-column-bg {
        padding: 0;
      }
      &.default {
        color: #333333;
      }
      &.active {
        color: #4477ff;
      }

      .table-label {
        flex: 1;
      }
    }
  }
}
</style>
