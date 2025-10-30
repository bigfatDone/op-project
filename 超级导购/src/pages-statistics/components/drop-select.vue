<template>
  <!-- 下拉选择 -->
  <view class="op-flex-xy-center op-flex-around op-p-x-lg">
    <view
      class="op-drop-down-select"
      v-if="
        ![
          'ranking',
          'RANKING_SHOP_POTENTIAL',
          'RANKING_SHOP_CUSTOMER',
          'RANKING_SHOP_AMOUNT',
          'RANKING_PERSONAL_POTENTIAL',
          'RANKING_PERSONAL_CUSTOMER',
          'RANKING_PERSONAL_AMOUNT'
        ].includes(type)
      "
    >
      <view @click="toggle">
        <view class="head op-flex-xy-center">
          <view :class="['title', selectIds.length ? 'active' : '']">数据范围</view>
          <view class="icon">
            <u-icon name="arrow-down" :color="selectIds.length ? '#4378ff' : '#333333'" :size="10"></u-icon>
          </view>
        </view>
      </view>
    </view>
    <sl-drop-down-select
      title="本月"
      :list="monthList"
      @confirm="monthConfirm"
      v-model="monthValue"
      class="op-flex op-p-r-10"
      titleSize="28"
      headBgColor="transparent"
    ></sl-drop-down-select>
  </view>
</template>
<script>
import { formatDate } from '@/utils/tools'
export default {
  components: {},
  props: {
    type: {
      type: String,
      default: 'board'
    },
    curDate: {
      type: String,
      default: ''
    },
    selectIds: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      monthValue: '3',
      monthList: [
        { label: '今日', value: '1', checked: false },
        { label: '本周', value: '2', checked: false },
        { label: '本月', value: '3', checked: false },
        { label: '本季', value: '4', checked: false },
        { label: '本年', value: '5', checked: false }
      ]
    }
  },
  watch: {
    curDate(val) {
      this.monthValue = val
    }
  },
  mounted() {
    this.monthConfirm()
  },
  methods: {
    monthConfirm() {
      if (!this.monthValue) {
        return
      }
      const params = {
        monthValue: this.monthValue,
        dateRange: this.getDateRange()
      }
      this.$emit('monthConfirm', params)
    },
    toggle() {
      const params = {
        selectIds: this.selectIds.join(',')
      }
      this.$jumpTo({
        name: 'statistics-dept-select',
        params
      })
    },
    getDateRange() {
      const now = new Date() //当前日期
      const nowDayOfWeek = now.getDay() //今天本周的第几天
      const nowDay = now.getDate() //当前日
      const nowMonth = now.getMonth() //当前月
      let nowYear = now.getYear() //当前年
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
        1: getToday,
        2: getWeekStartDate,
        3: getMonthStartDate,
        4: getQuarterStartDate,
        5: getYearStartDate
      }

      return typeMap[this.monthValue]() + '~' + getToday()
    }
  }
}
</script>
<style lang="scss" scoped>
.op-drop-down-select {
  position: relative;
  z-index: 9999;
  .head {
    position: relative;
    padding: 20rpx 0;
    z-index: 9999;
  }
  .title {
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
    &.active {
      color: #4378ff;
    }
  }
  .icon {
    margin-left: 6rpx;
  }
}
</style>
