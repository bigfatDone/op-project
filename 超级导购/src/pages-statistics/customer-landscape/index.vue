<template>
  <view class="customer-landscape">
    <!-- 横屏提示 -->
    <view class="landscape-tip" v-if="!isLandscape">
      <view class="tip-content">
        <sl-icon name="shuaxin" size="40rpx" color="#4378ff" class="tip-icon" @click="goBack"></sl-icon>
        <view class="tip-text">请将设备横屏以获得最佳查看体验</view>
      </view>
    </view>

    <!-- 横屏内容 -->
    <view class="landscape-content" v-if="isLandscape">
      <view class="header-top">
        <view class="close-btn" @click="goBack">
          <sl-icon name="guanbi" size="16rpx" color="#666666"></sl-icon>
        </view>
      </view>
      <view class="header">
        <view class="title">客户类型近6月统计</view>
        <view class="header-right">
          <view class="date-range">{{ pastSixMonth }}</view>
        </view>
      </view>

      <view class="chart-container">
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
</template>

<script>
import qiunDataCharts from '../qiun-data-charts/components/qiun-data-charts/qiun-data-charts.vue'

export default {
  name: 'CustomerLandscape',
  components: { qiunDataCharts },
  data() {
    return {
      isLandscape: false,
      pastSixMonth: '',
      monthValue: '3',
      userIdList: [],
      departmentIdList: [],
      isLoaded: false,
      canvas2d: true,
      opts2: {
        color: ['rgba(255,199,61,1)', 'rgba(70,165,255,1)', 'rgba(17,199,135,1)'],
        padding: [0, 5, 0, 5],
        margin: 10,
        enableScroll: false,
        dataLabel: true,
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
            width: 15,
            seriesGap: 10,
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
      legendData: [
        { name: '意向客户', color: 'rgba(255,199,61,1)' },
        { name: '合同客户', color: 'rgba(70,165,255,1)' },
        { name: '订金客户', color: 'rgba(17,199,135,1)' }
      ]
    }
  },
  onLoad(options) {
    // 获取传递的参数
    this.monthValue = options.monthValue || '3'
    this.pastSixMonth = options.pastSixMonth || ''
    if (options.userIdList) {
      this.userIdList = options.userIdList.split(',').filter((id) => id)
    }
    if (options.departmentIdList) {
      this.departmentIdList = options.departmentIdList.split(',').filter((id) => id)
    }

    // 强制横屏显示
    this.isLandscape = true

    // 检测横屏状态
    this.checkOrientation()

    // 获取图表数据
    this.getMonthlyCustomerReport()
  },
  onShow() {
    this.checkOrientation()
  },
  onResize() {
    this.checkOrientation()
  },
  methods: {
    checkOrientation() {
      const systemInfo = uni.getSystemInfoSync()
      // 更可靠的横屏检测
      this.isLandscape = systemInfo.windowWidth > systemInfo.windowHeight

      // 如果页面已经设置了横屏方向，直接显示内容
      if (systemInfo.windowWidth > systemInfo.windowHeight) {
        this.isLandscape = true
      }

      console.log('横屏检测:', {
        windowWidth: systemInfo.windowWidth,
        windowHeight: systemInfo.windowHeight,
        isLandscape: this.isLandscape
      })
    },
    goBack() {
      uni.navigateBack()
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
    }
  }
}
</script>

<style lang="scss" scoped>
.customer-landscape {
  width: 100vw;
  height: 100vh;
  background: #f5f5f5;
  position: relative;

  .landscape-tip {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f5f5;
    z-index: 999;

    .tip-content {
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: center;
      text-align: center;

      .tip-icon {
        margin-bottom: 20rpx;
        animation: rotate 2s linear infinite;
      }

      .tip-text {
        font-size: 32rpx;
        color: #666666;
        line-height: 1.5;
      }
    }
  }

  .landscape-content {
    width: 100%;
    height: 100vh;
    display: flex;
    flex-direction: column;
    padding: 10rpx 20rpx 30rpx 40rpx;
    box-sizing: border-box;
    overflow: hidden;
    .header-top {
      .close-btn {
        width: 30rpx;
        height: 30rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #fff;
        border-radius: 50%;
        box-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.1);
      }
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: left;
      margin-bottom: 3rpx;
      flex-shrink: 0;
      height: 30rpx;

      .title {
        font-size: 20rpx;
        font-weight: 600;
        color: #333;
      }

      .header-right {
        display: flex;
        align-items: center;
        gap: 10rpx;
        margin-left: 20rpx;
      }

      .date-range {
        font-size: 16rpx;
        color: #999;
      }
    }

    .chart-container {
      background: #fff;
      border-radius: 12rpx;
      padding: 8rpx;
      box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
      margin-bottom: 3rpx;
      height: 400rpx;
      position: relative;
      overflow: hidden;
    }
  }
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 横屏样式优化 */
@media screen and (orientation: landscape) {
  .customer-landscape {
    .landscape-content {
      .header {
        .title {
          font-size: 18rpx;
        }

        .date-range {
          font-size: 14rpx;
        }
      }

      .chart-container {
        padding: 6rpx;
        height: 350rpx;
      }
    }
  }
}

/* 强制横屏样式 */
.customer-landscape {
  .landscape-content {
    .header {
      .title {
        font-size: 18rpx;
      }

      .date-range {
        font-size: 14rpx;
      }
    }

    .chart-container {
      height: 380rpx;
    }
  }
}
</style>
