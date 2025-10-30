<template>
  <div class="main">
    <div class="page-top" :style="{ backgroundImage: `url(${imgList[0]})` }">
      <sl-navbar :showSearchBtn="false" :transparentBg="true" :fixed="false"></sl-navbar>
      <div class="header-card" :style="{ backgroundImage: `url(${imgList[1]})` }">
        <div class="title op-flex">
          <img class="air-ball" :src="imgList[2]" />
          <span>{{ activityInfo.name }}</span>
        </div>
        <div class="data-row">
          活动参与商场数
          <span class="org-num">{{ (statistics.length ? statistics[0].orgNumber : 0) | commaNumber }}</span>
          家
        </div>
      </div>
    </div>
    <div class="page-content">
      <div v-for="(item, index) in statistics" :key="index" class="group">
        <div class="title-bar">{{ item.moduleName }}</div>
        <div class="data-card-list">
          <div class="data-card" v-for="(card, i) in item.userActionDataStatisticsVOS" :key="i">
            <div class="title">{{ type[card.userActionType] }}</div>
            <div class="data">{{ card.totalNumber | commaNumber }}</div>
            <div class="data-label">累计总值</div>
            <div class="data op-flex-xy-center">
              <span>{{ card.todayNumber | commaNumber }}</span>
              <img :src="imgList[3]" class="arrow" />
            </div>
            <div class="data-label">今日新增</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
// 每三位数字一个逗号
const commaNumber = (value) => {
  const reg = /(\d)(?=(?:\d{3})+$)/g
  const newNumber = value.toString().replace(reg, '$1,')
  return newNumber
}

export default {
  name: 'ActivityDataStatistics',
  filters: { commaNumber },
  data() {
    return {
      statistics: [],
      imgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/statistics/bg.png', 750, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/statistics/head-card-bg.png', 750, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/statistics/air-ball.png', 750, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/statistics/up-arrow.png', 750, true)
      ],
      type: {
        ACT_BROWSE: '浏览',
        ACT_SIGNUP: '报名',
        ACT_SECKILL: '限时抢购',
        ACT_PAYMENT: '下订',
        ACT_FORWORD: '转发',
        ACT_GET_COUPON: '领券',
        ACT_BUY_ACTIVITY_CARD: '售卡',
        ACT_HELP_SECKILL: '助力秒杀',
        ACT_COLLECT_LIKE: '集赞完成',
        ACT_INTO_LIVE: '进直播间',
        ACT_RESERVE_LIVE: '直播预约',
        ACT_LIVE_SECKILL: '直播秒杀',
        ACT_LIVE_PAYMENT: '直播下订',
        ACT_SIGNUP_FOLLOW: '报名跟进',
        ACT_BUY_ACTIVITY_CARD_FOLLOW: '售卡跟进',
        ACT_SECKILL_FOLLOW: '秒杀跟进',
        ACROSS_CATEGORY_BUY_CARD_BRING_ORDER: '跨品类售卡带单',
        ACROSS_CATEGORY_SECKILL_BRING_ORDER: '跨品类秒杀带单',
        ACROSS_CATEGORY_PAYMENT_BRING_ORDER: '跨品类下订带单',
        DIFFERENT_PLACE_BUY_CARD_BRING_ORDER: '异地售卡带单',
        DIFFERENT_PLACE_SECKILL_BRING_ORDER: '异地秒杀带单',
        DIFFERENT_PLACE_PAYMENT_BRING_ORDER: '异地下订带单',
        DIFFERENT_PLACE_GROUP_PURCHASE_BRING_ORDER: '异地拼团带单',
        ACROSS_CATEGORY_GROUP_PURCHASE_BRING_ORDER: '跨品类拼团带单',
        ACT_GROUP_PURCHASE: '拼团完成'
      }
    }
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo'])
  },
  onLoad() {
    this.getStatistics()
  },
  methods: {
    async getStatistics() {
      const { status, data, message } = await this.$http('activity/getUserAction', {
        activityId: this.activityInfo.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.statistics = data
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  min-height: 100vh;
  background: #f2f3f5;
}
.page-top {
  padding-bottom: 156rpx;
  background-size: 100% 100%;
}
.page-content {
  margin-top: -120rpx;
  .title-bar {
    margin-left: 30rpx;
    border-left: 8rpx solid #ef2d21;
    padding-left: 13rpx;
    font-size: 36rpx;
    font-weight: 600;
    color: #333333;
  }
  .data-card-list {
    display: flex;
    margin-top: 25rpx;
    padding: 0 22.5rpx;
    flex-wrap: wrap;
    .data-card {
      background: #ffffff;
      width: 220rpx;
      margin: 7.5rpx;
      border-radius: 16rpx;
      padding-bottom: 35rpx;
      .title {
        color: #f1493c;
        font-size: 26rpx;
        margin-left: 23rpx;
        margin-top: 24rpx;
      }
      .data {
        margin-top: 26rpx;
        text-align: center;
        font-weight: 600;
        font-size: 36rpx;
      }
      .data-label {
        text-align: center;
        color: #6a6a6a;
        font-size: 24rpx;
      }
    }
  }
}
.arrow {
  width: 17rpx;
  height: 24rpx;
  margin-left: 10rpx;
}
.data-row {
  color: #ffffff;
  font-size: 28rpx;
  margin-top: 30rpx;
  .org-num {
    font-size: 58rpx;
    font-weight: bold;
    margin-left: 31rpx;
    margin-right: 15rpx;
  }
}
.group {
  padding-bottom: 43rpx;
}
.header-card {
  background-size: 100% 100%;
  margin: 0 29rpx;
  height: 218rpx;
  box-shadow: 0 5rpx 43rpx 0 rgba(214, 34, 39, 0.24);
  border-radius: 16rpx;
  padding: 39rpx 0 0 39rpx;
  .title {
    .air-ball {
      width: 29rpx;
      height: 37rpx;
    }
    span {
      color: #fff1b7;
      font-weight: 600;
      font-size: 30rpx;
      margin-left: 16rpx;
    }
  }
}
</style>
