<template>
  <view class="customer-board">
    <view class="data-card">
      <view class="card-title op-flex-between op-flex-y-center">
        <view class="title-left">数据概览</view>
        <view class="title-right">{{ dateRangeDate }}</view>
      </view>
      <view class="card-content">
        <view :class="['content-block', `content-block${index + 1}`]" v-for="(item, index) in blockList" :key="index">
          <view class="item" v-for="(item2, index2) in item.list" :key="index2">
            <view class="item-title" @click="toDetail(item2)">{{ item2.value }}</view>
            <view class="item-content">{{ item2.name }}</view>
            <view class="item-content" v-if="marketAvg">
              均值
              <span style="color: #4378ff" class="op-m-l-10">{{ marketAvg[item2.key] === null ? '-' : marketAvg[item2.key] }}</span>
            </view>
          </view>
        </view>
      </view>
      <view class="card-tips op-flex-y-center op-flex" @click="showTips = true" v-if="marketAvg">
        <sl-icon name="dengpao" size="30rpx" color="#666666" class="op-m-r-10"></sl-icon>
        <view>均值为{{ marketAvg.marketRank }}级市场平均值</view>
      </view>
    </view>
    <view class="data-card">
      <view class="card-title op-flex-between op-flex-y-center">
        <view class="title-left">客户类型近6月统计</view>
        <view class="title-right op-flex-y-center">
          <view>{{ pastSixMonth }}</view>
          <div class="iconfont icon-quanping op-m-l-10" @click="openLandscapeView"></div>
        </view>
      </view>
      <view class="card-content">
        <view style="height: 440rpx">
          <!-- https://ask.dcloud.net.cn/question/141887 -->
          <!-- ucharts 图表会随着页面上下滑动而移动bug 真机canvas2d设置为true 开发工具设置为false -->
          <qiun-data-charts
            type="column"
            :ontap="true"
            :canvas2d="canvas2d"
            :opts="opts2"
            :chartData="chartData2"
            v-if="isLoaded"
          ></qiun-data-charts>
        </view>
      </view>
    </view>
    <u-popup :show="showTips" mode="center" @close="showTips = false" round="12rpx" zIndex="999999" :safeAreaInsetBottom="false">
      <view class="tips_dialog">
        市场均值每日更新一次，本次统计的{{ marketAvg.marketRank }}级市场均值取值为{{ marketAvg.marketClassifyName }}
      </view>
    </u-popup>
  </view>
</template>
<script>
import { formatDate } from '@/utils/tools'

import qiunDataCharts from '../qiun-data-charts/components/qiun-data-charts/qiun-data-charts.vue'

import { mapGetters } from 'vuex'

export default {
  components: { qiunDataCharts },
  props: {
    monthValue: {
      type: String,
      default: '3'
    },
    dateRangeDate: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      pastSixMonth: '',
      marketAvg: null,
      blockList: [
        {
          name: '',
          list: [
            {
              name: '潜客',
              value: '-',
              key: 'potentialCustomerNum'
            },
            {
              name: '客户',
              value: '-',
              key: 'customerNum'
            },
            {
              name: '定金客户',
              value: '-',
              key: 'earnestCustomerNum'
            },
            {
              name: '合同客户',
              value: '-',
              key: 'contractCustomerNum'
            }
          ]
        },
        {
          name: '',
          list: [
            {
              name: '收款金额（万元）',
              value: '-',
              key: 'receiptAmount'
            },
            {
              name: '合同金额（万元）',
              value: '-',
              key: 'contractAmount'
            },
            {
              name: '客单值（万元）',
              value: '-',
              key: 'customerOrderVal'
            }
          ]
        }
      ],
      opts2: {
        color: ['rgba(255,199,61,1)', 'rgba(70,165,255,1)', 'rgba(17,199,135,1)'],
        padding: [0, 5, 0, 5],
        margin: 10,
        enableScroll: false,
        dataLabel: false,
        legend: {
          position: 'top',
          itemGap: 10,
          borderRadius: 4,
          lineHeight: 40
        },
        xAxis: {
          disableGrid: true
        },
        yAxis: {
          gridType: 'dash',
          data: [
            {
              axisLine: false,
              textAlign: 'center',
              min: 0
            }
          ]
        },
        extra: {
          column: {
            type: 'group',
            width: 6,
            seriesGap: 3,
            activeBgColor: '#000000',
            activeBgOpacity: 0.08
          }
        }
      },
      chartData2: {
        categories: [],
        series: [
          {
            name: '意向客户',
            data: [0, 0, 0, 0, 0, 0]
          },
          {
            name: '合同客户',
            data: [0, 0, 0, 0, 0, 0]
          },
          {
            name: '订金客户',
            data: [0, 0, 0, 0, 0, 0]
          }
        ]
      },
      monthData: [],
      userIdList: [],
      departmentIdList: [],
      showTips: false,
      isLoaded: false,
      canvas2d: true
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    positionVerify() {
      // 系统管理员、职业经理人、老板 显示均值
      const positionsTyes = (this.userInfo?.positionList || []).map((e) => e.type)
      const positionIncludes = ['sysmanager', 'ZhiYiJiLiRen', 'LaoBan']
      return !!positionsTyes.filter((item) => positionIncludes.includes(item))?.length
    }
  },

  watch: {
    monthValue() {
      // 数据概览
      this.getCustomerBoard()
    }
  },
  mounted() {
    this.initData()
    uni.$on('refresh_select_dept_list', (selectList) => {
      this.userIdList = []
      this.departmentIdList = []
      selectList.forEach((item) => {
        if (item.isPeople) {
          this.userIdList.push(item.id)
        } else {
          this.departmentIdList.push(item.id)
        }
      })
      this.$emit(
        'selectIdsList',
        selectList.map((item) => item.id)
      )
      // 数据概览
      this.getCustomerBoard()
    })

    const platform = wx.getSystemInfoSync().platform
    //开发者工具
    if (platform === 'devtools') {
      this.canvas2d = false
    }
  },
  destroyed() {
    uni.$off('refresh_select_dept_list')
  },
  methods: {
    initData() {
      // 数据概览
      this.getCustomerBoard()
      // 月度统计
      this.getMonthlyCustomerReport()
    },
    async getCustomerBoard() {
      const params = {
        timeFrame: this.monthValue,
        userIdList: this.userIdList,
        departmentIdList: this.departmentIdList
      }
      const { status, data } = await this.$http('statistics/getCustomerBoard', params)
      if (!status) {
        return
      }
      // 赋值
      this.blockList.forEach((item) => {
        item.list.forEach((subItem) => {
          const key = subItem.key
          subItem.value = data[key]
        })
      })

      this.marketAvg = data.marketAvg
    },
    getMonthArr() {
      const month = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']
      let monthArr = []
      const lastMonth = new Date().getMonth() + 1
      if (lastMonth >= 7) {
        monthArr = month.slice(lastMonth - 6, lastMonth)
      } else {
        monthArr = month.filter((item, index) => {
          if (lastMonth >= 7) {
            return
          }
          return index < lastMonth
        })
        if (monthArr.length < 6) {
          month.reverse().forEach((item, index) => {
            if (index < 6 - lastMonth) {
              monthArr.unshift(item)
            }
          })
        }
      }
      return monthArr
    },
    async getMonthlyCustomerReport() {
      const params = {
        timeFrame: this.monthValue,
        userIdList: this.userIdList,
        departmentIdList: this.departmentIdList
      }
      this.isLoaded = false
      const { status, data } = await this.$http('statistics/monthlyCustomerReport', params)
      this.isLoaded = true
      if (!status) {
        return
      }
      this.isLoaded = true
      const monthData = this.getMonthArr()
      this.chartData2.categories = []
      const yixinagkehu = []
      const shoukuankehu = []
      const hetongkehu = []
      monthData.forEach((month) => {
        const item = data.find((e) => e.xMonth === month)
        const xMonth = month.replace(/^0/, '') + '月'
        this.chartData2.categories.push(xMonth)
        if (item) {
          yixinagkehu.push(item.intentionNum || 0)
          shoukuankehu.push(item.receiptNum || 0)
          hetongkehu.push(item.contractNum || 0)
        } else {
          yixinagkehu.push(0)
          shoukuankehu.push(0)
          hetongkehu.push(0)
        }
      })
      this.chartData2.series[0]['data'] = yixinagkehu
      this.chartData2.series[1]['data'] = hetongkehu
      this.chartData2.series[2]['data'] = shoukuankehu

      // 获取年月
      const year = new Date().getFullYear()
      const month = new Date().getMonth() + 1

      this.pastSixMonth = (month >= 6 ? year : year - 1) + '/' + monthData[0] + '-' + year + '/' + monthData[monthData.length - 1]
    },
    toDetail(item) {
      console.log(item)
      if (item.key === 'customerOrderVal') {
        this.$Toast('暂无明细页面')
        return
      }
      const typeMap = {
        potentialCustomerNum: 'BOARD_POTENTIAL_CUSTOMER',
        customerNum: 'BOARD_CUSTOMER',
        earnestCustomerNum: 'BOARD_EARNEST_CUSTOMER',
        contractCustomerNum: 'BOARD_CONTRACT_CUSTOMER',
        receiptAmount: 'BOARD_RECEIPT_AMOUNT',
        contractAmount: 'BOARD_CONTRACT_AMOUNT',
        customerOrderVal: 'ANALYSIS_NEW_CUSTOMER'
      }
      const params = {
        title: item.name.replace('（万元）', '') + '明细',
        type: typeMap[item.key],
        monthValue: this.monthValue,
        userIdList: this.userIdList.join(','),
        departmentIdList: this.departmentIdList.join(',')
      }
      this.$jumpTo({
        name: 'statistics-details',
        params
      })
    },
    openLandscapeView() {
      // 跳转到横屏查看页面
      this.$jumpTo({
        name: 'statistics-customer-landscape',
        params: {
          monthValue: this.monthValue,
          userIdList: this.userIdList.join(','),
          departmentIdList: this.departmentIdList.join(','),
          pastSixMonth: this.pastSixMonth
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.customer-board {
  padding: 24rpx;
  box-sizing: border-box;
  .data-card {
    background: #fff;
    border-radius: 16rpx;
    padding: 24rpx;
    margin-bottom: 24rpx;
    .card-title {
      .title-left {
        font-size: 32rpx;
        font-weight: 600;
        color: #333;
      }
      .title-right {
        font-size: 22rpx;
        font-weight: 400;
        color: #999;
      }
    }
    .card-content {
      .content-block {
        border-radius: 12rpx;
        display: flex;
        align-items: center;
        justify-content: space-around;
        padding: 28rpx 0;
        margin-top: 24rpx;
      }
      .content-block1 {
        background: #f5fcfa;
      }
      .content-block2 {
        background: #f3f5fb;
      }
      .content-block3 {
        background: #f3f5fb;
      }
      .item-title {
        font-size: 36rpx;
        color: #333;
        font-weight: 600;
        text-align: center;
      }
      .item-content {
        font-size: 24rpx;
        color: #666;
        text-align: center;
        margin-top: 12rpx;
      }
    }
    .card-tips {
      font-size: 24rpx;
      color: #666666;
      margin-top: 24rpx;
    }
  }
}
.tips_dialog {
  width: 600rpx;
  padding: 40rpx;
  font-size: 28rpx;
  color: #666666;
}
</style>
