<template>
  <scroll-view scroll-y class="op-height-100 op-p-y-sm">
    <view class="interactTrail-tabs op-flex op-p-y-base op-p-x-lg">
      <view
        v-for="(item, index) in actionTypeList"
        :key="item.actionType"
        @click="tabsChange(index)"
        :op-collect-id="`app_serviceNo_${item.actionType.toLocaleLowerCase()}`"
        :class="['item', item.actionType === actionType && 'active']"
      >
        {{ item.title }}
      </view>
    </view>
    <view class="section op-p-x-lg" v-if="actionType === 'PAY_ORDERS'">
      <view class="noData" v-if="payOrders.loading">数据加载中..</view>
      <view class="payOrders-list list" v-else-if="payOrders.list.length">
        <view class="item op-p-base card op-m-b-lg" v-for="(item, index) in payOrders.list" :key="index" @click="goPayOrderDetail(item)">
          <view class="op-flex op-flex-between">
            <view>来源平台：{{ item.platform }}</view>
            <view class="card-status">{{ item.orderStatus }}</view>
          </view>
          <view>拍付订单号：{{ item.orderNum }}</view>
          <view>拍付时间：{{ formatDate(item.payTime, 'yyyy-MM-dd HH:mm:ss') }}</view>
          <view>品牌品类：{{ item.brandName || '' }}{{ item.categoryName || '' }}</view>
        </view>
      </view>
      <view class="noData" v-else>暂无数据哦</view>
    </view>

    <view class="section" v-else-if="actionType === 'ACTIVITY_ORDERS'">
      <view class="noData" v-if="activityOrders.loading">数据加载中..</view>
      <view class="exclusiveBenefits-list list" v-else-if="activityOrders.list.length">
        <view class="item op-p-lg" v-for="(item, index) in activityOrders.list" :key="index" @click="goOrderDetail(item)">
          <view class="op-flex">
            <view class="description op-flex-1">订单编号：{{ item.simpleProductOrderVo.orderNo }}</view>
            <view class="status">{{ item.orderStatusName }}</view>
          </view>
          <view class="op-flex-xy-center item op-p-y-base">
            <view class="op-flex-xy-center op-m-r-lg" v-if="item.simpleProductOrderVo.goodsPicture">
              <sl-image-custom
                :src="item.simpleProductOrderVo.goodsPicture"
                width="200rpx"
                height="200rpx"
                mode="aspectFit"
                :isPreview="true"
              ></sl-image-custom>
            </view>
            <view class="op-flex-1">
              <view class="title">{{ item.simpleProductOrderVo.productName }}</view>
              <view class="description">活动：{{ item.activityName }}</view>
              <view class="description">导购：{{ item.simpleProductOrderVo.belongName }}</view>
              <view class="description">商场：{{ item.simpleProductOrderVo.orgName }}</view>
              <view class="description">支付商户：{{ item.simpleProductOrderVo.merchantName }}</view>
            </view>
          </view>
          <view class="op-flex">
            <view class="op-flex-1 op-flex">
              <div class="tags">{{ item.simpleProductOrderVo.brandName + item.simpleProductOrderVo.categoryName }}</div>
            </view>
            <text class="title money number" v-if="item.simpleProductOrderVo.totalMoney">{{ item.simpleProductOrderVo.totalMoney }}</text>
          </view>
        </view>
      </view>
      <view class="noData" v-else>暂无数据哦</view>
    </view>
    <view class="section" v-else-if="actionType === 'MEMBER_ORDERS'">
      <view class="noData" v-if="memberOrders.loading">数据加载中..</view>
      <view class="exclusiveBenefits-list list" v-else-if="memberOrders.list.length">
        <view class="item op-p-lg" v-for="(item, index) in memberOrders.list" :key="index">
          <view class="description">订单编号：{{ item.code }}</view>
          <view class="op-flex-xy-center item op-p-y-base" v-for="(goods, gindex) in item.subOrderList" :key="gindex">
            <view class="op-flex-xy-center op-m-r-lg" v-if="goods.goods.goodsMainPic">
              <sl-image-custom
                :src="goods.goods.goodsMainPic"
                width="150rpx"
                height="150rpx"
                mode="aspectFit"
                :isPreview="true"
              ></sl-image-custom>
            </view>
            <view class="op-flex-1">
              <view class="op-flex">
                <view class="op-flex-1 title">{{ goods.goods.goodsName }}</view>
                <view class="status">{{ goods.statusDesc }}</view>
              </view>
              <view class="op-flex description">
                <view class="op-flex-1 op-flex">
                  <text class="number op-m-r-sm" v-if="goods.goods.goodsIntegral">{{ goods.goods.goodsIntegral }}</text>
                  <text class="unit" v-if="goods.goods.goodsIntegral">积分</text>
                  <text class="op-p-x-base" v-if="goods.goods.goodsIntegral && goods.goods.goodsPrice">+</text>
                  <text class="money number op-m-r-sm" v-if="goods.goods.goodsPrice">{{ goods.goods.goodsPrice }}</text>
                  <text class="unit" v-if="goods.goods.goodsPrice">元</text>
                </view>
                <view>×{{ goods.quantity }}</view>
              </view>
            </view>
          </view>
          <view class="op-flex description">
            <view class="op-flex-1"></view>
            <text class="op-m-r-sm">共{{ item.goodsNumber }}件商品，合计</text>
            <text class="number op-m-r-sm" v-if="item.payIntegral">{{ item.payIntegral }}</text>
            <text class="unit" v-if="item.payIntegral">积分</text>
            <text class="op-p-x-base" v-if="item.payIntegral && item.payPrice">+</text>
            <text class="money number op-m-r-sm" v-if="item.payPrice">{{ item.payPrice }}</text>
            <text class="unit" v-if="item.payPrice">元</text>
          </view>
        </view>
      </view>
      <view class="noData" v-else>暂无数据哦</view>
    </view>
    <view class="section op-p-x-lg" v-else-if="actionType === 'EXCLUSIVE_BENEFITS'">
      <view class="noData" v-if="exclusiveBenefits.loading">数据加载中..</view>
      <view class="exclusiveBenefits-list list" v-else-if="exclusiveBenefits.list.length">
        <view class="op-flex-xy-center item op-p-y-lg" v-for="(item, index) in exclusiveBenefits.list" :key="index">
          <view class="op-flex-xy-center op-m-r-lg" v-if="item.img">
            <sl-image-custom :src="item.img" width="200rpx" height="150rpx" mode="aspectFit" :isPreview="true"></sl-image-custom>
          </view>
          <view class="op-flex-1">
            <view class="op-flex">
              <view class="op-flex-1 title">{{ item.activityCommodityName }}</view>
              <view class="status">{{ item.statusTxt }}</view>
            </view>
            <view class="op-flex op-flex-between">
              <view class="op-flex-1">
                <view class="description">中奖活动：{{ item.activityName }}</view>
                <view class="date op-p-y-10">{{ item.participateTimeText }}</view>
              </view>
              <view>
                <view class="detail" v-if="item.activityCommodityDetail" @click="viewDetail(item)">查看详情</view>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view class="noData" v-else>暂无数据哦</view>
    </view>
  </scroll-view>
</template>
<script>
import { mapGetters } from 'vuex'
import { handleCopy } from '@/utils/uniapi'
import { formatDate } from '@/utils/tools'

export default {
  data() {
    return {
      actionType: '',
      actionTypeList: [
        { title: '拍付订单', actionType: 'PAY_ORDERS', action: 'getPayOrdersList' },
        { title: '活动订单', actionType: 'ACTIVITY_ORDERS', action: 'getActivityOrdersList' },
        { title: '会员订单', actionType: 'MEMBER_ORDERS', action: 'getMemberOrdersList' },
        { title: '专属福利', actionType: 'EXCLUSIVE_BENEFITS', action: 'getBenefitList' }
      ],
      payOrders: {
        loading: false,
        list: []
      },
      activityOrders: {
        loading: false,
        list: []
      },
      memberOrders: {
        loading: false,
        list: []
      },
      exclusiveBenefits: {
        loading: false,
        list: []
      }
    }
  },
  computed: {
    ...mapGetters(['customerInfo']),
    serviceNoInfo() {
      return this.customerInfo?.serviceNoInfo || null
    }
  },
  methods: {
    handleCopy,
    formatDate,
    async tabsChange(index) {
      const item = this.actionTypeList[index]
      this.actionType = item.actionType
      if (item.action && typeof this[item.action] === 'function') {
        this[item.action]()
      }
    },
    async getPayOrdersList() {
      if (this.payOrders.loading) {
        return
      }
      this.payOrders.loading = true
      this.payOrders.list = []
      const { status, data, message } = await this.$http('customer/getECommercePage', {
        serviceId: this.serviceNoInfo.serviceId || '',
        pageNo: 1,
        pageSize: 100
      })
      this.payOrders.loading = false
      if (!status) {
        return this.$Toast(message || '加载失败')
      }
      this.payOrders.list = data.records || []
    },
    async getActivityOrdersList() {
      if (this.activityOrders.loading) {
        return
      }
      this.activityOrders.loading = true
      this.activityOrders.list = []
      const { status, data, message } = await this.$http('customer/getCustomerOrderListByCustomer', {
        externalCustomerId: this.serviceNoInfo.mainCustomerId || ''
      })
      this.activityOrders.loading = false
      if (!status) {
        return this.$Toast(message || '加载失败')
      }
      this.activityOrders.list = data || []
    },
    goPayOrderDetail(item) {
      this.$jumpTo({ name: 'pages-e-commerce-verification-detail', params: { id: item?.id } })
    },
    goOrderDetail(item) {
      if (item.orderStatusName === '助力中') {
        return
      }
      this.$store.commit('setActivityOrderDetail', item)
      this.$jumpTo({
        name: 'activity-admin-myOrderDetail',
        params: {
          orderId: item.simpleProductOrderVo.productOrderId
        }
      })
    },
    async getMemberOrdersList() {
      if (this.memberOrders.loading) {
        return
      }
      this.memberOrders.loading = true
      this.memberOrders.list = []
      const { status, data, message } = await this.$http('customer/getMallCustomerOrdersRecordPage', {
        creatorId: this.serviceNoInfo.mainCustomerId || ''
      })
      this.memberOrders.loading = false
      if (!status) {
        return this.$Toast(message || '加载失败')
      }
      this.memberOrders.list = (data.records || []).map((x) => ({
        ...x,
        goodsNumber: x.subOrderList.reduce((prev, curr) => prev + curr.quantity, 0)
      }))
    },

    viewDetail(item) {
      this.$jumpTo({ name: 'jsonConfigDetail', params: { id: item.activityCommodityDetail } })
    },
    async getBenefitList() {
      if (this.exclusiveBenefits.loading) {
        return
      }
      this.exclusiveBenefits.loading = true
      this.exclusiveBenefits.list = []
      const { status, data, message } = await this.$http('customer/getPointsActivityRecordPage', {
        pageNo: 1,
        pageSize: 100,
        userId: this.serviceNoInfo.mainCustomerId || ''
      })
      this.exclusiveBenefits.loading = false
      if (!status) {
        return this.$Toast(message || '加载失败')
      }
      this.exclusiveBenefits.list = (data.records || [])
        .map((item) => {
          item.statusTxt = (item.status === '1' ? '已' : '未') + '领取'
          item.participateTimeText = item.participateTime ? formatDate(item.participateTime, 'yyyy-MM-dd HH:mm:ss') : '无'
          return item
        })
        .filter(({ activityCommodityType }) => activityCommodityType !== 'POINTS')
    },
    init() {
      this.tabsChange(0)
    }
  }
}
</script>
<style lang="scss" scoped>
.interactTrail-tabs {
  .item {
    flex: 1;
    color: #333;
    height: 64rpx;
    line-height: 64rpx;
    font-size: 28rpx;
    text-align: center;
    border-radius: 40rpx;
    background: #eaecf1;
    &.active {
      color: #fff;
      background: #4378ff;
    }
    & + .item {
      margin-left: $uni-spacing-row-lg;
    }
  }
}
.list {
  .item + .item {
    border-top: 1rpx solid #eee;
  }
  .title {
    font-size: 30rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 600;
    color: #333333;
    margin: 11rpx 24rpx 15rpx 0;
  }
  .status {
    font-size: 28rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #4378ff;
  }
  .detail {
    font-size: 22rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    padding: 10rpx;
    color: #666;
    border-radius: 12rpx;
    border: 1rpx solid #666666;
  }

  .description,
  .date {
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666666;
    margin: 0 0 6rpx 0;
  }
  .number {
    font-weight: bold;
  }
  .money::before {
    content: '￥';
    font-size: 18rpx;
  }
  .tags {
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
    color: #4378ff;
    height: 50rpx;
    line-height: 50rpx;
    background: #e8eeff;
    border-radius: 28rpx;
    padding: 0 24rpx;
  }
}
.noData {
  text-align: center;
  font-size: 24rpx;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #666666;
  height: 300rpx;
  line-height: 300rpx;
}

.card {
  // margin: 20rpx;
  border-radius: 20rpx;
  font-size: 28rpx;
  line-height: 48rpx;
  box-shadow: 0 0 8rpx 0 rgba(0, 0, 0, 0.6);
  &-status {
    color: #628efd;
    font-weight: 600;
  }
}
</style>
