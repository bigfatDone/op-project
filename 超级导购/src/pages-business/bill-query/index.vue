<template>
  <view class="pages-bill-query__list">
    <!-- 滚动列表模块 -->
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList" style="width: 650rpx">
      <view slot="head">
        <!-- 下拉选择 -->
        <view class="drop-down-select">
          <view class="trade-date op-flex-xy-center" @click="handleTradeDateClick">
            <view class="title" :class="{ active: tradeDateActive }">交易日期</view>
            <view class="icon" :class="{ active: tradeDateActive }">
              <u-icon name="arrow-down" :color="tradeDateActive ? '#4578ff' : '#333'" :size="10"></u-icon>
            </view>
          </view>
          <sl-drop-down-select
            title="收支类型"
            :list="payTypeOptions"
            :disabled="loading === 'loading'"
            :isEssential="true"
            @confirm="confirmPayType"
            v-model="params.payType"
            class="op-flex op-p-r-10"
          ></sl-drop-down-select>
          <sl-drop-down-select
            title="业务类型"
            :list="businessTypeOption"
            :disabled="loading === 'loading'"
            @confirm="confirmType"
            v-model="params.type"
            class="op-flex op-p-r-10"
          ></sl-drop-down-select>
        </view>
      </view>
      <view slot="content" class="scroll-list__content">
        <view>
          <view v-if="params.operateStartDt" class="result-date">{{ formatDate(params.operateStartDt, 'yyyy年MM月') }}</view>
          <view class="result-content op-flex">
            <view class="result-income">收入￥{{ getAmountThousands(incomeTotalAmount / 100) }}</view>
            <view>支出￥{{ getAmountThousands(expenditureTotalAmount / 100) }}</view>
          </view>
        </view>
        <view v-for="(item, index) in dataList" :key="index" class="list-item op-flex-y-center op-flex-between op-m-b-lg">
          <view class="list-item-title">{{ item.typeName }}</view>
          <view class="list-item-right">
            <view class="amount" :class="{ 'amount-income': item.amount > 0 }">
              {{ item.amount > 0 ? '+' : '' }}{{ getAmountThousands(item.amount / 100) }}
            </view>
            <view class="date">{{ formatDate(item.operateDt, 'yyyy-MM-dd HH:mm') }}</view>
          </view>
        </view>
      </view>
      <view slot="foot" class="btn-wrap">
        <u-button type="primary" @click.native.stop="$jumpTo({ name: 'gb-withdraw' })">提现</u-button>
      </view>
    </sl-scroll-page>

    <u-datetime-picker
      :show="tradeDateActive"
      v-model="tradeDate"
      mode="year-month"
      @close="handlePickerClose"
      @cancel="handlePickerClose"
      @confirm="handlePickerConfirm"
    ></u-datetime-picker>
  </view>
</template>

<script>
// 任务列表 目前只有合同签订任务
import { mapGetters } from 'vuex'
import { formatDate, getAmountThousands, deepClone } from '@/utils/tools'

export default {
  data() {
    return {
      payTypeOptions: [
        { label: '全部', value: '' },
        { label: '收入', value: 'income' },
        { label: '支出', value: 'expenditure' }
      ],
      businessTypeOption: [
        { label: '全部', value: '' },
        { label: '企补活动', value: 'subsidy_enterprise' },
        { label: '安装提现', value: 'install_withdraw' }
      ],
      loading: '',
      params: {
        payType: '',
        type: '',
        operateStartDt: '',
        operateEndDt: '',
        pageNo: 1,
        pageSize: 10
      },
      total: 0, // 总条数
      dataList: [{}],
      tradeDateActive: false,
      tradeDate: new Date().getTime(),
      incomeTotalAmount: 0,
      expenditureTotalAmount: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    formatDate,
    getAmountThousands,
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 选择收支类型
    confirmPayType(e) {
      this.params.payType = e
      this.getDataList()
    },
    // 选择业务类型
    confirmType(e) {
      this.params.type = e
      this.getDataList()
    },
    // 输入框搜索
    async onSearch() {
      this.getDataList()
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('stateSubsidy/subsidyPayBillPage', this.handleParams())
        // 获取统计数据
        this.getCount()
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '列表获取失败')
          return
        }
        const list = (data?.records || []).map((item) => {
          item.amount = +item.amount
          return item
        })
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data.total
      } catch (error) {
        console.error('获取任务列表数据', error)
      }
    },
    // 数据统计
    async getCount() {
      const { status, data } = await this.$http('stateSubsidy/subsidyPayBillCount', this.handleParams())
      if (!status || !data) {
        return
      }
      this.incomeTotalAmount = data.incomeTotalAmount || 0
      this.expenditureTotalAmount = data.expenditureTotalAmount || 0
    },
    handleParams() {
      this.params.orgId = this.userInfo.orgId
      const params = deepClone(this.params)
      !params.operateStartDt && delete params.operateStartDt
      !params.operateEndDt && delete params.operateEndDt
      return params
    },
    handleTradeDateClick() {
      this.tradeDateActive = !this.tradeDateActive
    },
    handlePickerClose() {
      this.params.operateStartDt = undefined
      this.params.operateEndDt = undefined
      this.getDataList()
      this.tradeDateActive = false
    },
    handlePickerConfirm({ value }) {
      const date = new Date(value)
      const year = date.getFullYear()
      const month = date.getMonth() + 1 // 月份是从 0 开始的，所以需要加 1

      // 获取该月份的第一天
      this.params.operateStartDt = new Date(year, month - 1, 1).getTime()
      // 获取该月份的最后一天，并设置时间为 23:59:59
      const lastDay = new Date(year, month, 0)
      lastDay.setHours(23, 59, 59, 999) // 设置时间为 23:59:59.999
      this.params.operateEndDt = lastDay.getTime()
      this.getDataList()
      this.tradeDateActive = false
    }
  },
  async onLoad() {
    this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
.pages-bill-query__list {
  .drop-down-select {
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 48rpx;
    .trade-date {
      .title {
        font-size: 22rpx;
        color: #333;
        &.active {
          color: #4578ff;
          font-weight: 500;
        }
      }
      .icon {
        margin-left: 6rpx;
        transition: 0.3s all;
        &.active {
          transform: rotate(180deg);
        }
      }
    }
  }
  .scroll-list__content {
    overflow: auto;
    padding: 24rpx 24rpx 0;
    .result-date {
      margin-bottom: 12rpx;
      font-weight: 600;
      font-size: 28rpx;
      color: #333;
    }
    .result-content {
      margin-bottom: 24rpx;
      font-size: 24rpx;
      color: #666;
    }
    .result-income {
      margin-right: 24rpx;
    }
    .list-item {
      padding: 30rpx 24rpx;
      background-color: white;
      border-radius: 15rpx;
      &:last-child {
        margin-bottom: 0;
      }
      &-title {
        font-size: 34rpx;
        font-weight: 600;
        color: #333;
      }
      &-right {
        text-align: right;
        .amount {
          margin-bottom: 8rpx;
          font-size: 26rpx;
          font-weight: 600;
          color: #333;
        }
        .amount-income {
          color: #ff0000;
        }
        .date {
          font-size: 24rpx;
          color: #666;
        }
      }
    }
  }
  .btn-wrap {
    padding: 24rpx;
    background: #fff;
  }
}
</style>
