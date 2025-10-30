<template>
  <view class="page op-height-100vh op-flex-column op-m-b-100">
    <view class="page-content op-flex op-flex-column op-p-t-lg op-m-t-10">
      <view class="month-tabs op-p-y-base op-p-x-lg op-p-b-lg">
        <view class="op-flex op-flex-row">
          <view
            v-for="(item, index) in dateTypeList"
            :key="index"
            @click="tabsChange(item, index)"
            class="month-tabs-item op-flex-xy-center op-m-r-base"
            :class="[index === currentTabs && 'active']"
          >
            {{ item.name }}
          </view>
        </view>
      </view>
      <view class="content-info op-bg-fff op-flex op-flex-column op-m-x-lg op-p-lg">
        <scroll-view
          id="scrollContent"
          class="scroll-content"
          :scroll-top="scrollTop"
          :style="scrollContentStyle"
          scroll-y
          @scrolltolower="reachBottom"
        >
          <view class="info-amount op-flex-row op-flex-between" v-if="statisticsInfo">
            <view
              class="settled op-flex-column op-flex-xy-center"
              :class="{ settledActive: currentSettledTabType === 'confirmed' }"
              @click="handChangeSettledTag('confirmed')"
            >
              <view class="info-amount-price op-flex-row op-flex-y-center">
                <view class="info-amount-symbol">¥</view>
                {{ statisticsInfo.settledTotalAmount || 0 }}
              </view>
              <view class="info-amount-text">已结算佣金</view>
            </view>
            <view
              class="settled op-flex-column op-flex-xy-center"
              :class="{ settledActive: currentSettledTabType === 'wait_confirm' }"
              @click="handChangeSettledTag('wait_confirm')"
            >
              <view class="info-amount-price op-flex-row op-flex-y-center">
                <view class="info-amount-symbol">¥</view>
                {{ statisticsInfo.waitConfirmTotalAmount || 0 }}
              </view>
              <view class="info-amount-text">待确认佣金</view>
            </view>
          </view>
          <view class="info-settlement-details op-flex op-flex-column op-p-t-30">
            <view class="detail-head">{{ currentSettledTabType === 'confirmed' ? '已结算明细：' : '待确认明细：' }}</view>
            <view class="detail-content op-flex-column">
              <template v-if="settledList.length > 0">
                <view class="content-item op-flex-column op-p-t-lg" v-for="(cItem, cIndex) in settledList" :key="cIndex">
                  <view class="op-flex-row op-flex-between content-p-b-12">
                    <view class="content-item-title">{{ cItem.customerName }}佣金{{ cItem.giftList.length > 0 ? '-礼品奖励' : '' }}</view>
                    <view class="op-flex op-flex-y-center">
                      <view class="content-item-price op-flex-row" v-if="cItem.totalAmount">
                        ¥
                        <view class="op-p-l-sm">{{ cItem.totalAmount }}</view>
                      </view>
                      <view v-if="cItem.giftList.length > 0" class="op-color-main op-font-24" @click="handleShowGiftModal(cItem)">
                        查看礼品
                      </view>
                    </view>
                  </view>
                  <view class="content-item-date op-flex-row op-flex-between op-p-b-lg">
                    <view>中介：{{ cItem.brokerName || '暂无' }}</view>
                    <view class="op-flex-row">
                      <view v-if="currentSettledTabType === 'confirmed'">发起结算时间：</view>
                      <view class="op-p-l-sm" v-if="cItem.settleDt">{{ formatDate(cItem.settleDt, 'yyyy-MM-dd HH:mm:ss') || '暂无' }}</view>
                    </view>
                  </view>
                  <u-line color="#EAEAEA" v-if="cIndex != settledItemList.length - 1" />
                </view>
              </template>
              <u-empty v-else mode="list" text="暂无相关数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
    <u-modal :show="showGiftModal" :show-cancel-button="false" confirm-text="确定" @confirm="showGiftModal = false">
      <scroll-view scroll-y class="gift-list">
        <view v-for="(item, index) in giftList" :key="index" :class="{ 'op-m-b-base': index != giftList.length - 1 }">
          <sl-image-custom width="100%" mode="widthFix" :src="item.ossKey"></sl-image-custom>
        </view>
      </scroll-view>
    </u-modal>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { formatDate } from '@/utils/tools'
import env from '@/utils/env'
export default {
  data() {
    return {
      loading: false,
      bankImg: `${env.ossUrl}/MTDS/broker/images/yinhangka.png`,
      params: {
        brokerId: '',
        pageSize: 20,
        pageNo: 1
      },
      currentTabs: 0,
      scrollTop: 0,
      scrollContentStyle: 'height: calc(100vh - 290rpx)',
      dateTypeList: [
        {
          value: 'all',
          name: '全部'
        },
        {
          value: 'thisYear',
          name: '今年'
        },
        {
          value: 'lastThreeMouths',
          name: '近3月'
        },
        {
          value: 'thisMonth',
          name: '本月'
        },
        {
          value: 'today',
          name: '今日'
        }
      ],
      currentSettledTabType: 'confirmed',
      settledList: [],
      settledItemList: [], // 明细
      statisticsInfo: {}, // 佣金统计信息
      total: 0,
      beginTime: null,
      endTime: null,
      showGiftModal: false,
      giftList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    formatDate: formatDate,
    handChangeSettledTag(type) {
      this.currentSettledTabType = type
      this.getDataList()
    },
    tabsChange(item, index) {
      this.currentTabs = index
      if (item.value === 'thisYear') {
        this.beginTime = new Date(new Date().getFullYear(), 0, 1).getTime()
        this.endTime = new Date().getTime()
      } else if (item.value === 'lastThreeMouths') {
        this.beginTime = this.getLastThreeMonthDate()
        this.endTime = new Date().getTime()
      } else if (item.value === 'thisMonth') {
        this.getThisMonthDate()
      } else if (item.value === 'today') {
        this.beginTime = new Date(new Date().setHours(0, 0, 0, 0)).getTime()
        this.endTime = new Date(new Date().setHours(23, 59, 59, 999)).getTime()
      } else {
        this.beginTime = null
        this.endTime = null
      }
      this.getDataList()
    },
    async getStatisticsData() {
      const params = {
        beginTime: this.beginTime,
        endTime: this.endTime
      }
      const { status, data, message } = await this.$http('broker/getBrokerCommissionStatistics', params)
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.statisticsInfo = data || {}
      this.currentSettledTabType === 'confirmed'
      await this.getDataList()
    },
    async getDataList(pageNo = 1) {
      if (this.loading) {
        return
      }

      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      params.status = this.currentSettledTabType
      params.orgId = this.userInfo?.orgId
      if (this.currentSettledTabType === 'confirmed') {
        params.settleStartDt = this.beginTime || ''
        params.settleEndDt = this.endTime || ''
      } else {
        params.createStartDt = this.beginTime || ''
        params.createEndDt = this.endTime || ''
      }
      try {
        this.loading = true
        const { status, data, message } = await this.$http('broker/getCommissionSettleApplyPage', params)
        this.loading = false
        if (!status) {
          this.$Toast(message || '数据获取失败')
          return
        }
        const list = data.records || []
        list.forEach((item) => {
          item.giftList = []
          item.customerSettleCoList.forEach((cItem) => {
            if (cItem.settleType === 'gift_reward' && cItem.giftAttachmentList?.length > 0) {
              item.giftList.push(...cItem.giftAttachmentList)
            }
          })
        })
        this.settledList = pageNo === 1 ? list : this.settledList.concat(list)
        console.log('this.settledList====', this.settledList)
        this.total = data?.total || 0
      } catch (error) {
        this.loading = false
        console.error('数据获取', error)
      }
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.settledList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    getThisMonthDate() {
      const now = new Date()
      const year = now.getFullYear()
      const month = now.getMonth() // 注意：月份是从0开始的，0代表1月，11代表12月
      const firstDayOfMonth = new Date(year, month, 1).getTime() // 当前月的第一天
      const nextMonth = month + 1 // 下一个月的月份（从0开始）
      const lastDayOfMonth = new Date(year, nextMonth, 0).getTime() // 当前月的最后一天（下个月的第一天减1天）

      this.beginTime = firstDayOfMonth
      this.endTime = lastDayOfMonth
    },
    getLastThreeMonthDate() {
      const year = new Date().getFullYear()
      const month = new Date().getMonth() + 1 //0-11表示1-12月
      const day = new Date().getDate()
      const endMonthDay = new Date(year, month, 0).getDate()
      let beginDt = ''
      // 如果是1、2、3月，年数往前推一年
      if (month - 3 <= 0) {
        //3个月前所在月的总天数
        const start3MonthDay = new Date(year - 1, 12 - (3 - parseInt(month)), 0).getDate()
        if (start3MonthDay < day) {
          //3个月前所在月的总天数小于现在的天日期
          beginDt = year - 1 + '-' + (12 - (3 - month)) + '-' + start3MonthDay
        } else {
          beginDt = year - 1 + '-' + (12 - (3 - month)) + '-' + day
        }
      } else {
        const start3MonthDay = new Date(year, parseInt(month) - 3, 0).getDate() //3个月前所在月的总天数
        if (start3MonthDay < day) {
          //3个月前所在月的总天数小于现在的天日期
          if (day < endMonthDay) {
            //当前天日期小于当前月总天数,2月份比较特殊的月份
            beginDt = year + '-' + (month - 3) + '-' + (start3MonthDay - (endMonthDay - day))
          } else {
            beginDt = year + '-' + (month - 3) + '-' + start3MonthDay
          }
        } else {
          beginDt = year + '-' + (month - 3) + '-' + day
        }
      }
      beginDt = new Date(beginDt).setHours(0, 0, 0, 0)
      return beginDt
    },
    handleShowGiftModal(item) {
      this.showGiftModal = true
      this.giftList = item.giftList
    }
  },
  async onLoad(query) {
    await this.getStatisticsData()
  }
}
</script>

<style lang="scss" scoped>
.page {
  box-sizing: border-box;
  overflow: hidden;
}
.page-head {
  .head-bank {
    width: 702rpx;
    height: 100rpx;
    background: #f5f8ff;
    border-radius: 16rpx;
    .bank-icon {
      width: 40rpx;
      height: 40rpx;
      border-radius: 8rpx;
      .img {
        width: 40rpx;
        height: 40rpx;
        border-radius: 8rpx;
      }
    }
    .bank-text {
      font-weight: 400;
      font-size: 32rpx;
      color: #333333;
    }
  }
}
.content-p-b-12 {
  padding-bottom: 12rpx;
}
.page-content {
  .month-tabs {
    .month-tabs-item {
      width: 127rpx;
      height: 64rpx;
      background: #ffffff;
      border-radius: 8rpx;
      font-weight: 400;
      font-size: 28rpx;
      color: #666666;
      text-align: center;
    }
    .active {
      background: #4378ff;
      border-radius: 8rpx;
      color: #ffffff;
    }
  }
  .content-info {
    .info-amount {
      height: 149rpx;
      border-radius: 12rpx;
      .settled {
        width: 315rpx;
        height: 152rpx;
        background: #f3f5fb;
        border-radius: 12rpx;
        color: #333333;
      }
      .settledActive {
        background: #4378ff;
        color: #ffffff;
      }

      .info-amount-price {
        font-size: 48rpx;
        font-weight: 600;
        .info-amount-symbol {
          font-size: 28rpx;
        }
      }
      .info-amount-text {
        font-weight: 400;
        font-size: 24rpx;
        text-align: center;
      }
    }
    .info-settlement-details {
      .detail-head {
        font-weight: 600;
        font-size: 28rpx;
        color: #333333;
      }
      .detail-content {
        .content-item {
          .content-item-title {
            font-weight: 400;
            font-size: 28rpx;
            color: #333333;
          }
          .content-item-price {
            margin-right: 20rpx;
            font-weight: 600;
            font-size: 28rpx;
            color: #ff0000;
          }
          .content-item-date {
            font-weight: 400;
            font-size: 24rpx;
            color: #999999;
            letter-spacing: 0;
          }
        }
      }
    }
  }
}

.safe-bottom-customer {
  /* 兼容 iOS < 11.2 */
  height: calc(50px + constant(safe-area-inset-bottom));
  /* 兼容 iOS >= 11.2 */
  height: calc(50px + env(safe-area-inset-bottom));
}
.gift-list {
  max-height: 800rpx;
}
</style>
