<template>
  <view class="pages-withdraw">
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList">
      <!-- 提现金额信息 -->
      <section slot="head" class="withdraw-info content-section">
        <view class="withdraw-info__item op-flex-y-center op-flex-between">
          <view class="op-m-r-20">可提现金额</view>
          <view class="value">¥ {{ accountData.availBalance || 0 }}</view>
        </view>
        <view class="withdraw-info__item op-flex-y-center op-flex-between">
          <view class="op-m-r-20">冻结金额</view>
          <view class="value">¥ {{ accountData.forzenBalance || 0 }}</view>
        </view>
        <view class="withdraw-info__item op-flex-y-center op-flex-between">
          <view class="op-m-r-20">本次提现金额</view>
          ￥
          <view class="value op-flex-1"><input type="digit" v-model="withdrawAmount" placeholder="请输入提现金额" /></view>
        </view>
        <view class="btn-wrap">
          <u-button type="primary" :loading="btnLoading" @click="confirmWithdraw">确认提现</u-button>
        </view>
      </section>
      <!-- 提现记录 -->
      <section slot="content" class="withdraw-record">
        <div class="record-title">提现记录</div>
        <div class="record-table content-section">
          <div class="table-title op-flex">
            <div class="op-flex-1">提现时间</div>
            <div class="op-flex-1">提现金额</div>
            <div class="op-flex-1">提现人</div>
            <div class="op-flex-1">状态</div>
          </div>
          <div v-for="(record, index) in dataList" :key="index" class="table-line op-flex-y-center">
            <div class="op-flex-1">{{ formatDate(record.createTime, 'yyyy-MM-dd HH:mm:ss') }}</div>
            <div class="op-flex-1">{{ record.coAmount ? `￥${record.coAmount / 100}` : '' }}</div>
            <div class="op-flex-1">{{ record.creator || '' }}</div>
            <div class="op-flex-1">{{ record.coStatusDesc || '' }}</div>
          </div>
        </div>
      </section>
    </sl-scroll-page>
  </view>
</template>

<script>
import { Confirm } from '@/utils/dialog'
import { formatDate } from '@/utils/tools'

export default {
  data() {
    return {
      accountData: {},
      withdrawAmount: '',
      dataList: [],
      params: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0,
      loading: '',
      btnLoading: false
    }
  },
  onLoad() {
    this.getBalance()
    this.getDataList()
  },
  methods: {
    formatDate,
    async getBalance() {
      const { status, data, message } = await this.$http('stateSubsidy/selectBalanceByOrgId')
      if (!status) {
        this.$Toast(message)
        return
      }
      data.availBalance = data.availBalance ? data.availBalance / 100 : data.availBalance
      data.forzenBalance = data.forzenBalance ? data.forzenBalance / 100 : data.forzenBalance
      this.accountData = data
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },

    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      const { status, data, message } = await this.$http('stateSubsidy/getCashoutPage', this.params)
      if (!status) {
        this.$Toast(message || '列表获取失败')
        return
      }
      this.dataList = pageNo === 1 ? data?.records : this.dataList.concat(data?.records)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },

    verifyData(value) {
      if (!this.accountData.availBalance) {
        this.$Toast('未获取到可提现金额')
        return false
      }

      // 校验输入值是否为数字
      value = parseFloat(value)
      if (isNaN(value)) {
        this.$Toast('请输入有效的数字')
        return false
      }
      if (!value || value <= 0) {
        this.$Toast('提现金额不能小于或等于0')
        return false
      }
      // 校验输入值是否小于可提现金额
      if (parseFloat(value) > parseFloat(this.accountData.availBalance)) {
        this.$Toast('提现金额不能大于可提现金额')
        return false
      }
      return true
    },

    async confirmWithdraw() {
      if (!this.verifyData(this.withdrawAmount)) {
        return
      }
      Confirm({
        content: `是否确认提现${this.withdrawAmount}元`,
        confirm: async () => {
          this.btnLoading = true
          const { status, message } = await this.$http('stateSubsidy/submitMerCashout', {
            type: 'RECV',
            coAmount: this.withdrawAmount * 100 // 单位为分
          })
          this.btnLoading = false
          if (!status) {
            this.$Toast(message || '提现失败')
            return
          }
          this.withdrawAmount = ''
          this.$Toast('提现成功')
          this.getBalance()
          this.getDataList()
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.pages-withdraw {
  font-size: 28rpx;
  .content-section {
    background: #ffffff;
    border-radius: 12rpx;
  }
  .withdraw-info {
    margin: 24rpx 24rpx 0;
    padding: 24rpx;
    &__item {
      padding-bottom: 10rpx;
    }

    input {
      padding: 10rpx;
      border-bottom: 1px solid #ccc;
    }

    .btn-wrap {
      margin-top: 24rpx;
    }
  }

  .withdraw-record {
    margin: 24rpx;
    .record-title {
      margin: 24rpx 0;
      color: #666;
    }
    .record-table {
      padding-bottom: 20rpx;
      text-align: center;
      .table-title {
        margin-bottom: 10rpx;
        padding: 24rpx 0;
        font-size: 30rpx;
        border-bottom: 2rpx solid #eee;
      }
      .table-line {
        padding: 20rpx 0;
        font-size: 24rpx;
        color: #666;
      }
    }
  }
}
</style>
