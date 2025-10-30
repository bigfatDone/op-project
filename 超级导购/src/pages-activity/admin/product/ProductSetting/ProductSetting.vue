<template>
  <div class="main">
    <sl-search @onSearch="getList(1)" placeholder="请输入商品名称" v-model="productName" clearabled></sl-search>

    <view class="interactTrail-tabs op-p-t-base op-p-l-lg">
      <view
        v-for="(item, index) in playWayList"
        :key="index"
        @click="playWayChange(item.value)"
        :class="['item', item.value === playWayActive && 'active']"
      >
        {{ item.label }}
      </view>
    </view>

    <div v-if="playWayActive === 'LIVE'" class="clean-chat-contents">
      <div class="clean-chat-btn">
        <div class="chat-comment">直播间评论区</div>
        <div>
          <u-button type="primary" text="一键清空" size="small" @click="cleanChannelChat"></u-button>
        </div>
      </div>
      <div class="clean-chat-tips">请于每次正式开播前点击清空</div>
    </div>
    <OpList :list="dataList" :total="total" :loading="loadStatus">
      <div class="list" slot="content">
        <LiveProductItem
          v-if="playWayActive === 'LIVE'"
          :list="dataList"
          :showBrandCategory="showBrandCategory"
          @refresh="getList()"
          @updateItem="updateItem"
          @updateSort="updateSort"
        ></LiveProductItem>
        <CardProductItem
          v-if="playWayActive === 'SELL_CARD'"
          :list="dataList"
          @refresh="getList()"
          @updateItem="updateItem"
          @updateSort="updateSort"
        ></CardProductItem>
        <HelpSeckillProductItem
          v-if="playWayActive === 'HELP_SECKILL'"
          :list="dataList"
          @refresh="getList()"
          @updateItem="updateItem"
          @updateSort="updateSort"
        ></HelpSeckillProductItem>
        <SeckillProductItem
          v-if="playWayActive === 'SECKILL_PRODUCT'"
          :list="dataList"
          @refresh="getList()"
          @updateItem="updateItem"
          @updateSort="updateSort"
        ></SeckillProductItem>
        <GroupProductItem
          v-if="playWayActive === 'GROUSE_PURCHASE'"
          :list="dataList"
          @refresh="getList()"
          @updateItem="updateItem"
        ></GroupProductItem>
        <CouponProductItem
          v-if="playWayActive === 'COUPON'"
          :list="dataList"
          @refresh="getList()"
          @updateItem="updateItem"
          @updateSort="updateSort"
        ></CouponProductItem>
      </div>
    </OpList>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import LiveProductItem from './components/LiveProductItem/LiveProductItem.vue'
import CardProductItem from './components/CardProductItem/CardProductItem.vue'
import HelpSeckillProductItem from './components/HelpSeckillProductItem/HelpSeckillProductItem.vue'
import SeckillProductItem from './components/SeckillProductItem/SeckillProductItem.vue'
import GroupProductItem from './components/GroupProductItem/GroupProductItem.vue'
import CouponProductItem from './components/CouponProductItem/CouponProductItem.vue'
import OpList from '../../../components/OpList.vue'

export default {
  name: 'ProductSetting',
  components: {
    LiveProductItem,
    CardProductItem,
    HelpSeckillProductItem,
    SeckillProductItem,
    GroupProductItem,
    CouponProductItem,
    OpList
  },
  data() {
    return {
      loadStatus: '',
      productName: '',
      showBrandCategory: false,
      channelId: '',
      playWayList: [
        {
          label: '直播商品',
          value: 'LIVE'
        },
        {
          label: '售卡',
          value: 'SELL_CARD'
        },
        {
          label: '助力秒杀',
          value: 'HELP_SECKILL'
        },
        {
          label: '限时抢购',
          value: 'SECKILL_PRODUCT'
        },
        {
          label: '拼团',
          value: 'GROUSE_PURCHASE'
        },
        {
          label: '优惠券',
          value: 'COUPON'
        }
      ],
      playWayActive: 'LIVE',
      dataList: [],
      params: {
        pageNo: 1,
        pageSize: 20
      }
    }
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo'])
  },
  methods: {
    async cleanChannelChat() {
      const { status, data, message } = await this.$http('activity/product/cleanChannelChat', {
        channelId: this.channelId
      })
      if (!status) {
        message && this.$Toast(message)
        return
      } else if (data) {
        this.$Toast('评论区已清空')
      }
    },
    getPlayWay() {
      this.playWayList.forEach((item) => {
        this.$set(item, 'show', this.activityUser.activityPlayWays.includes(item.value))
      })
      this.playWayList = this.playWayList.filter((item) => item.show)
      this.playWayActive = this.playWayList[0].value
      if (this.playWayActive === 'LIVE') {
        this.getLiveConfig()
      }
    },
    // 直播商品
    async getLiveConfig() {
      const { status, data, message } = await this.$http('activity/product/getLiveConfig', {
        activityId: this.activityInfo.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.showBrandCategory = data.showBrandCategory
      this.channelId = data.channelId
    },
    async getList(pageNo = 1) {
      if (this.loadStatus === 'loading') {
        return false
      }
      this.loadStatus = 'loading'
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      const params = {
        activityId: this.activityInfo.id,
        ...this.params
      }
      let url = ''
      switch (this.playWayActive) {
        case 'LIVE':
          url = 'getLiveProductList'
          params.productName = this.productName
          break
        case 'HELP_SECKILL':
          url = 'fetchHelpSeckillProductList'
          params.productName = this.productName
          break
        case 'SECKILL_PRODUCT':
          url = 'fetchSeckillProductList'
          params.productName = this.productName
          break
        case 'SELL_CARD':
          url = 'getActivityCardPageList'
          params.name = this.productName
          break
        case 'GROUSE_PURCHASE':
          url = 'getGroupPurchaseProductList'
          params.productName = this.productName
          break
        case 'COUPON':
          url = 'getActivityCouponPageList'
          params.title = this.productName
          break
        default:
      }
      const { status, data, message } = await this.$http('activity/product/' + url, params)
      if (!status) {
        this.loadStatus = 'error'
        message && this.$Toast(message)
        return
      }
      this.total = data.total
      const list = data.records
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loadStatus = 'success'
    },
    async playWayChange(value) {
      this.playWayActive = value
      await this.getList()
    },
    updateItem(item, index) {
      this.dataList[index] = item
    },
    updateSort(pre, next) {
      ;[this.dataList[pre], this.dataList[next]] = [this.dataList[next], this.dataList[pre]]
      this.$forceUpdate()
    }
  },

  async onShow() {
    await this.getList()
  },
  onLoad() {
    this.getPlayWay()
  },
  // 下拉刷新
  async onPullDownRefresh() {
    await this.getList()
    uni.stopPullDownRefresh()
  },
  // 上推加载
  async onReachBottom() {
    if (this.dataList.length < this.total) {
      this.getDataList(this.params.pageNo + 1)
    }
  }
}
</script>

<style scoped lang="scss">
.interactTrail-tabs {
  .item {
    margin-right: $uni-spacing-row-sm;
    margin-bottom: $uni-spacing-row-base;
    min-width: 156rpx;
    color: #333;
    height: 64rpx;
    line-height: 64rpx;
    display: inline-block;
    font-size: 28rpx;
    text-align: center;
    border-radius: 40rpx;
    background: #eaecf1;
    &.active {
      color: #fff;
      background: #4378ff;
    }
  }
}
.main {
  background: #f5f5f5;
  min-height: 100vh;
  box-sizing: border-box;
  padding: 16rpx 24rpx;
}

.clean-chat-contents {
  padding: 20rpx;
  background: #ffffff;
  margin-top: 10rpx;
  .clean-chat-btn {
    display: flex;
    justify-content: space-between;
    .chat-comment {
      font-size: 28rpx;
    }
  }
  .clean-chat-tips {
    font-size: 24rpx;
    color: red;
  }
}
.list {
  margin-top: 16rpx;
}
</style>
