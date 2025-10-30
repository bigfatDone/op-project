<template>
  <view class="pages-my__marketing-declaration-records">
    <sl-scroll-page :list="recordsList" :total="total" :loading="loading" @reachBottom="reachBottom" ref="opScrollList">
      <view slot="head">
        <view class="op-bg-fff op-p-lg op-flex-xy-center">
          <view class="op-flex-1 op-flex-xy-center" @click="datePicker = true">
            <text class="op-m-r-10" :style="{ color: datePicker ? '#4378FF' : '#333' }">报单日期</text>
            <u-icon size="10" :name="datePicker ? 'arrow-down-fill' : 'arrow-up-fill'" :color="datePicker ? '#4378FF' : '#333'"></u-icon>
          </view>
          <view class="op-flex-1 op-flex-xy-center" @click="shopPicker = true">
            <text class="op-m-r-10" :style="{ color: shopPicker ? '#4378FF' : '#333' }">所属门店</text>
            <u-icon size="10" :name="shopPicker ? 'arrow-down-fill' : 'arrow-up-fill'" :color="shopPicker ? '#4378FF' : '#333'"></u-icon>
          </view>
        </view>
      </view>
      <template #content>
        <view v-for="(item, index) in recordsList" :key="index" class="records-item">
          <view class="op-flex op-flex-between">
            <view class="shop-name">{{ item.shopName }}</view>
            <view class="appointment-order-num">共{{ item.appointmentOrderNum }}单</view>
          </view>
          <view class="op-flex op-flex-between op-p-t-lg">
            <view class="create-dt">{{ item.createDt ? $u.timeFormat(item.createDt, 'yyyy-mm-dd') : '' }}</view>
            <view class="more-info op-flex" @tap="viewDetail(item)">
              更多详情
              <u-icon size="14" name="arrow-right" color="#666"></u-icon>
            </view>
          </view>
        </view>
      </template>
    </sl-scroll-page>

    <!-- 时间选择 -->
    <u-datetime-picker :show="datePicker" v-model="date" mode="date" @confirm="chooseDate" @cancel="datePicker = false"></u-datetime-picker>

    <!-- 门店选择 -->
    <u-picker :show="shopPicker" :columns="[shopList]" keyName="shopName" @confirm="checkedShop" @cancel="cancelFn"></u-picker>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
export default {
  data() {
    return {
      loading: '',
      datePicker: false,
      shopPicker: false,
      date: '',
      total: 0,
      params: {
        orgId: '',
        shopId: '',
        createStartDt: '',
        createEndDt: '',
        pageNo: 1,
        pageSize: 20
      },
      recordsList: [],
      shopList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    async initScroll() {
      this.date = new Date().getTime()
      await this.getShops()
      await this.getRecords()
    },
    async getShops() {
      const orgId = this.userInfo?.marketId || this.userInfo?.orgId || ''
      if (!orgId) {
        return false
      }
      this.shopList = []
      // 查询虚拟门店
      const { status, data } = await this.$http('common/getFictitiousShopListByConToPost', {
        orgId
      })
      if (!status) {
        return false
      }
      this.shopList = data.map((item) => {
        return {
          shopName: item.shopName,
          shopId: item.shopId
        }
      })
    },
    async getRecords(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      this.params.orgId = this.userInfo?.marketId || this.userInfo?.orgId
      this.loading = 'loading'
      const { status, data } = await this.$http('marketingDeclaration/declarationList', this.params)
      if (!status) {
        this.loading = 'error'
        return false
      }
      if (pageNo === 1) {
        this.recordsList = []
      }
      this.total = data.total
      this.recordsList = this.recordsList.concat(data.records)
      this.loading = 'success'
    },
    chooseDate(e) {
      this.datePicker = false
      this.date = e.value
      this.params.createStartDt = e.value
      this.params.createEndDt = e.value + 86400000
      this.getRecords(1)
    },
    checkedShop(e) {
      this.shopPicker = false
      this.params.shopId = e.value[0].shopId
      this.getRecords(1)
    },
    cancelFn() {
      this.shopPicker = false
      this.params.shopId = ''
      this.getRecords(1)
    },
    viewDetail(item) {
      this.$jumpTo({ name: 'marketing-declaration', params: { type: 'view', id: item.id } })
    },
    reachBottom() {
      if (this.recordsList.length < this.total) {
        this.getRecords(this.params.pageNo++)
      }
    }
  },
  onPullDownRefresh() {
    this.getRecords(1)
  },
  onLoad() {
    this.initScroll()
  }
}
</script>
<style lang="scss" scoped>
.pages-my__marketing-declaration-records {
  .records-item {
    margin: 24rpx 24rpx 0;
    padding: 24rpx;
    background-color: #ffffff;
    border-radius: 16rpx;
  }
  .shop-name {
    font-size: 34rpx;
    font-weight: 500;
    color: #333;
  }
  .appointment-order-num {
    font-size: 32rpx;
    font-weight: 500;
    color: #333;
  }
  .create-dt,
  .more-info {
    font-size: 26rpx;
    font-weight: 400;
    color: #666;
  }
}
</style>
