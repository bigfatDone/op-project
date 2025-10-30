<template>
  <div class="main">
    <u-navbar
      title="客户明细"
      title-color="#fff"
      back-icon-color="#ffffff"
      :border-bottom="false"
      :background="{
        background: '#3C3C3C'
      }"
      @leftClick="customBack"
    ></u-navbar>
    <div class="activity-name">
      <img :src="imgList[0]" />
      {{ activityInfo.name || '' }}
    </div>
    <CustomerCard
      v-if="activityCustomerInfo"
      :isOnline="isOnline"
      :hasDetailButton="false"
      :item="activityCustomerInfo"
      :show-remark="true"
      @telDecrypt="
        (tel) => {
          activityCustomerInfo.businessUserAchievementUserInfoVO.userMobile = tel
        }
      "
    ></CustomerCard>
    <div class="order-list-title">订单列表（{{ list.length }}）</div>
    <div class="order-list">
      <div class="card" v-for="(item, index) in list" :key="index" @click="goOrderDetail(item)">
        <div class="header">
          <div class="left">
            <div class="playWay">{{ item.simpleProductOrderVo.buyTypeName }}</div>
            <div class="brand">{{ item.simpleProductOrderVo.brandName }}{{ item.simpleProductOrderVo.categoryName }}</div>
          </div>

          <div class="status" :style="{ color: statusColor[item.orderStatus] }">
            {{ item.orderStatusName }}
            {{ item.orderStatusName === '助力中' ? `${item.totalNumber}/${item.completeNumber}` : '' }}
            {{
              ['拼团中', '待使用'].includes(item.orderStatusName) && item.simpleProductOrderVo.groupNumber
                ? `${item.groupPurchaseLogVOList ? item.groupPurchaseLogVOList.length : 0}/${item.simpleProductOrderVo.groupNumber}`
                : ''
            }}
            <u-icon name="arrow-right" :color="statusColor[item.orderStatus]"></u-icon>
          </div>
        </div>
        <div class="goods-name">{{ item.simpleProductOrderVo.productName }}</div>
        <div v-if="item.simpleProductOrderVo.orderNo" class="cell" @click.stop="copy(item.simpleProductOrderVo.orderNo)">
          订单编号：{{ item.simpleProductOrderVo.orderNo }}
          <span class="copy">复制</span>
        </div>
        <div class="cell" v-if="item.simpleProductOrderVo.buyType !== 6">支付时间：{{ item.simpleProductOrderVo.payDate || '' }}</div>
        <div class="cell" v-if="item.simpleProductOrderVo.buyType !== 6">支付商户：{{ item.simpleProductOrderVo.merchantName }}</div>
        <div class="cell">
          服务导购：{{ item.simpleProductOrderVo.belongName }}
          <span class="phone">
            <CallPhoneNumber color="#2EC171" font-size="25rpx" :phone="item.simpleProductOrderVo.belongMobile"></CallPhoneNumber>
          </span>
        </div>
        <div class="cell orange" v-if="item.assignRemark">导购分配原因：{{ item.assignRemark }}</div>
        <div class="cell">商场：{{ item.simpleProductOrderVo.orgName }}</div>
        <!--        <div class="cell">-->
        <!--          进度：<span class="process">5/10</span>-->
        <!--        </div>-->
      </div>
    </div>
  </div>
</template>

<script>
// import EntryMixin from '@/mixins/EntryMixin'
import CustomerMixin from '../../static/CustomerMixin'
import CustomerCard from './components/CustomerCard'
import CallPhoneNumber from '@/pages-activity/components/CallPhoneNumber'
import { handlePath } from '@/utils/tools'
import { mapGetters } from 'vuex'
import { getActivityAndUserInfo, getUserInfo } from '@/pages-activity/static'
export default {
  components: {
    CustomerCard,
    CallPhoneNumber
  },
  mixins: [CustomerMixin],
  data() {
    return {
      list: [],
      imgList: [handlePath('oppeinAI/32lovehome/promotionTools/brand/customer/activity-icon.png', 750, true)],
      isSignUp: false,
      isOnline: false, // 是否线上带单
      statusColor: {
        0: '#EA3E43',
        1: '#FD6106',
        2: '#2EC171'
      },
      query: {}
    }
  },
  computed: {
    ...mapGetters(['activityInfo', 'activityCustomerInfo'])
  },
  async onLoad(query) {
    this.query = query
    this.isOnline = !!query.isOnline
    this.isSignUp = !!query.isSignUp
    const activityId = query.aid || query.activityId || query.id
    if (activityId) {
      await getUserInfo()
      await getActivityAndUserInfo(activityId)
    }
    this.initStart()
  },
  methods: {
    copy(text) {
      uni.setClipboardData({
        data: text
      })
    },
    async initStart() {
      if (this.isOnline && this.query.customerUserAccountId) {
        const { status, data, message } = await this.$http('activity/customer/getOneTakeGuest', {
          activityId: this.query.aid,
          customerUserAccountId: this.query.customerUserAccountId,
          userAccountId: this.query.userAccountId,
          brandId: this.query.brandId,
          categoryId: this.query.categoryId
        })
        if (!status) {
          return message && this.$Toast(message)
        }
        this.getActionTagList([data]) // customerMixin里的方法
        this.$store.commit('setActivityCustomerInfo', data)
      } else if (this.isSignUp && this.query.customerUserAccountId) {
        const params = {
          customerUserAccountId: this.query.customerUserAccountId,
          activityId: this.query.aid,
          userAccountId: this.query.userAccountId,
          filterType: 0,
          businessUserAchievementUserBrandCategoryTagVO: {
            watchLive: null,
            liveAppointment: null,
            report: null,
            spike: null,
            snapUp: null,
            payment: null,
            businessTypeActivityCard: null,
            coupon: null,
            collectLike: null,
            groupPurchase: null,
            lottery: null
          },
          pageNo: 1,
          pageSize: 1
        }
        const { status, data, message } = await this.$http('activity/customer/getAllSingUp', params)
        if (!status) {
          return message && this.$Toast(message)
        }
        this.getActionTagList(data.records) // customerMixin里的方法
        this.$store.commit('setActivityCustomerInfo', data.records[0])
      }
      this.getDetailList()
    },
    goOrderDetail(item) {
      if (item.orderStatusName === '助力中') {
        return
      }
      this.$store.commit('setActivityOrderDetail', item)
      this.$jumpTo({
        name: 'activity-admin-orderDetail'
      })
    },
    async getDetailList() {
      const api = this.isOnline ? 'getCustomerOrderListByOrderGuide' : 'getCustomerOrderListByGuide'
      const params = {
        userAccountId: this.activityCustomerInfo.businessUserAchievementUserInfoVO.userAccountId,
        activityId: this.activityInfo.id
      }
      if (this.isOnline) {
        params.brandId = this.activityCustomerInfo.businessUserAchievementUserInfoVO.takeGuestsBrandCategory.brandId
        params.categoryId = this.activityCustomerInfo.businessUserAchievementUserInfoVO.takeGuestsBrandCategory.categoryId
      } else {
        params.guideId = this.activityCustomerInfo.businessUserAchievementUserInfoVO.belongUserAccountId
      }
      const { status, data, message } = await this.$http(`activity/customer/${api}`, params)
      if (!status) {
        return message && this.$Toast(message)
      }
      this.list = data
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  padding: 148rpx 30rpx 30rpx;
  background: #f2f3f5;
  min-height: 100vh;
}
.activity-name {
  padding: 19rpx 0 25rpx 0;
  font-size: 30rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  > img {
    width: 37rpx;
    height: 35rpx;
    margin-right: 14rpx;
  }
}
.order-list-title {
  font-size: 30rpx;
  font-weight: bold;
  margin-top: 48rpx;
  margin-bottom: 16rpx;
}
.order-list {
  overflow: hidden;
  .card {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 26rpx 30rpx 49rpx 36rpx;
    margin-bottom: 24rpx;
    .header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 30rpx;
      .left {
        display: flex;
        align-items: center;
      }
      .status {
        display: flex;
        align-items: center;
        font-size: 28rpx;
        font-weight: bold;
      }
      .playWay {
        padding: 10rpx 21rpx;
        background: #ee8b43;
        border-radius: 12rpx;
        color: #ffffff;
        font-size: 25rpx;
        margin-right: 21rpx;
      }
      .brand {
        color: #6b6b6b;
        font-weight: bold;
      }
    }
    .goods-name {
      font-size: 30rpx;
      font-weight: bold;
      margin-bottom: 10rpx;
    }
    .cell {
      font-size: 25rpx;
      color: #6b6b6b;
      margin-bottom: 15rpx;
    }
    .phone {
      color: #2ec171;
      margin-left: 16rpx;
    }
    .process {
      color: #ee8b43;
    }
    .orange {
      color: #ee8b43;
    }
    .copy {
      display: inline-block;
      margin-left: 16rpx;
      font-size: 22rpx;
      padding: 0 6rpx;
      color: #fd6106;
      border-radius: 8rpx;
      border: 1px solid #fd6106;
    }
  }
}
</style>
