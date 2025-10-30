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
            v-model="params.fundType"
            class="op-flex op-p-r-10"
          ></sl-drop-down-select>
          <sl-drop-down-select
            title="业务类型"
            :list="businessTypeOption"
            :disabled="loading === 'loading'"
            @confirm="confirmType"
            v-model="params.businessType"
            class="op-flex op-p-r-10"
          ></sl-drop-down-select>
        </view>
      </view>
      <view slot="content" class="scroll-list__content">
        <view>
          <view v-if="params.bankTransBeginDt" class="result-date">{{ formatDate(params.bankTransBeginDt, 'yyyy年MM月') }}</view>
          <view class="result-content op-flex">
            <view class="result-income">收入￥{{ getAmountThousands(addAmountCount) }}</view>
            <view>支出￥{{ getAmountThousands(minAmountCount) }}</view>
          </view>
        </view>
        <view v-for="(item, index) in dataList" :key="index" class="list-item op-flex-y-center op-flex-between op-m-b-lg">
          <view class="list-item-title">{{ item.businessTypeDesc }}</view>
          <view class="list-item-right">
            <view class="amount" :class="{ 'amount-income': item.amount > 0 }">
              {{ item.amount > 0 ? '+' : '' }}{{ getAmountThousands(item.amount) }}
            </view>
            <view class="date">{{ formatDate(item.createTime, 'yyyy-MM-dd HH:mm') }}</view>
          </view>
        </view>
      </view>
      <view slot="foot" class="btn-wrap">
        <u-button type="primary" @click.native.stop="$jumpTo({ name: 'withdraw-funds' })" :disabled="disabled">提现</u-button>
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
import { formatDate, getAmountThousands, deepClone, asyncdDelay } from '@/utils/tools'

export default {
  data() {
    return {
      payTypeOptions: [
        { label: '全部', value: '' },
        { label: '收入', value: '1' },
        { label: '支出', value: '0' }
      ],
      businessTypeOption: [
        { label: '全部', value: '' },
        // { label: '入金', value: 'deposit' },
        { label: '资金托管放款', value: 'trans' },
        { label: '资金托管退回', value: 'refund_trans' },
        { label: '资金托管提现', value: 'cashout' }
      ],
      loading: '',
      params: {
        fundType: '',
        businessType: '',
        bankTransBeginDt: '',
        bankTransEndDt: '',
        pageNo: 1,
        pageSize: 10
      },
      total: 0, // 总条数
      dataList: [],
      tradeDateActive: false,
      tradeDate: new Date().getTime(),
      addAmountCount: 0,
      minAmountCount: 0,
      disabled: true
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
      this.params.fundType = e
      this.getDataList()
    },
    // 选择业务类型
    confirmType(e) {
      this.params.businessType = e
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
        const { status, data, message } = await this.$http('fundCustody/fundDetailPage', this.handleParams())
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '列表获取失败')
          return
        }
        this.addAmountCount = data.addAmountCount || 0
        this.minAmountCount = data.minAmountCount || 0
        const list = (data?.pageInfo?.records || []).map((item) => {
          item.amount = +item.amount
          return item
        })
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data?.pageInfo?.total
      } catch (error) {
        console.error('获取任务列表数据', error)
      }
    },
    handleParams() {
      const params = deepClone(this.params)
      !params.bankTransBeginDt && delete params.bankTransBeginDt
      !params.bankTransEndDt && delete params.bankTransEndDt
      return params
    },
    handleTradeDateClick() {
      this.tradeDateActive = !this.tradeDateActive
    },
    handlePickerClose() {
      this.params.bankTransBeginDt = undefined
      this.params.bankTransEndDt = undefined
      this.getDataList()
      this.tradeDateActive = false
    },
    handlePickerConfirm({ value }) {
      const date = new Date(value)
      const year = date.getFullYear()
      const month = date.getMonth() + 1 // 月份是从 0 开始的，所以需要加 1

      // 获取该月份的第一天
      this.params.bankTransBeginDt = new Date(year, month - 1, 1).getTime()
      // 获取该月份的最后一天，并设置时间为 23:59:59
      const lastDay = new Date(year, month, 0)
      lastDay.setHours(23, 59, 59, 999) // 设置时间为 23:59:59.999
      this.params.bankTransEndDt = lastDay.getTime()
      this.getDataList()
      this.tradeDateActive = false
    }
  },
  async onLoad() {
    if (this.userInfo.orgId === '1') {
      this.$Toast('集团人员不可使用！')
      await asyncdDelay(2000)
      return this.$back()
    }
    this.disabled = false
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
      padding: 20rpx 0;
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
