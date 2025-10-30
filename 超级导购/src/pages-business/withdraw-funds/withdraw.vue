<template>
  <view class="pages-withdraw">
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList">
      <!-- 提现金额信息 -->
      <section slot="head" class="withdraw-info">
        <sl-image-custom
          class="gold-bg"
          width="200rpx"
          mode="widthFix"
          :src="goldBgImg"
          bgColor="transparent"
          :showLoading="false"
        ></sl-image-custom>
        <view class="op-flex">
          <view class="withdraw-info__item op-flex-1">
            <view class="op-m-b-sm">
              <text class="symbol">¥</text>
              <text class="price">{{ accountData.availBalance || 0 }}</text>
            </view>
            <view class="op-m-r-20 op-flex-x-center">
              <sl-image-custom
                class="op-m-r-10"
                width="34rpx"
                mode="widthFix"
                :src="walletImg"
                bgColor="transparent"
                :showLoading="false"
              ></sl-image-custom>
              可提现金额
            </view>
          </view>
          <view class="withdraw-info__gap"></view>
          <view class="withdraw-info__item op-flex-1">
            <view class="op-m-b-sm">
              <text class="symbol">¥</text>
              <text class="price">{{ accountData.cashoutAmount || 0 }}</text>
            </view>
            <view class="op-m-r-20 op-flex-x-center">已提现金额</view>
          </view>

          <view class="withdraw-info__gap"></view>
          <view class="withdraw-info__item op-flex-1">
            <view class="op-m-b-sm">
              <text class="symbol">¥</text>
              <text class="price">{{ accountData.custodyAmount || 0 }}</text>
            </view>
            <view class="op-m-r-20 op-flex-x-center">托管金额</view>
          </view>
          <!-- 需求暂时隐藏 -->
          <!-- <view class="withdraw-info__gap"></view>
          <view class="withdraw-info__item op-flex-1">
            <view class="op-m-b-sm">
              <text class="symbol">¥</text>
              <text class="price">{{ accountData.forzenBalance || 0 }}</text>
            </view>
            <view class="op-m-r-20 op-flex-x-center">
              <sl-image-custom
                class="op-m-r-10"
                width="34rpx"
                mode="widthFix"
                :src="walletImg"
                bgColor="transparent"
                :showLoading="false"
              ></sl-image-custom>
              冻结金额
            </view>
          </view> -->
        </view>
        <view class="withdraw-box">
          <view class="withdraw-text">本次提现金额</view>
          <view class="op-flex-y-center">
            ￥
            <view class="op-flex-1">
              <u-input v-model="withdrawAmount" border="bottom" disabledColor="transparent" fontSize="52rpx"></u-input>
            </view>
          </view>
          <view class="btn-wrap">
            <u-button type="primary" :loading="btnLoading" shape="circle" @click="confirmWithdraw">确认提现</u-button>
          </view>
        </view>
      </section>
      <!-- 提现记录 -->
      <section slot="content" class="withdraw-record">
        <div class="record-title">提现记录</div>
        <div class="record-note">温馨提示：实际到账金额和手续费存在延时显示情况，系统会定时刷新，请稍后再查看</div>
        <!-- <div class="record-table">
          <div class="table-title op-flex">
            <div class="table-time">提现时间</div>
            <div class="op-flex-1">提现金额</div>
            <div class="op-flex-1">提现人</div>
            <div class="op-flex-1">状态</div>
          </div>
          <div v-for="(record, index) in dataList" :key="index" class="table-line op-flex-y-center">
            <div class="table-time">{{ formatDate(record.createTime, 'yyyy-MM-dd HH:mm:ss') }}</div>
            <div class="op-flex-1">{{ record.cashoutAmount ? `￥${record.cashoutAmount}` : '' }}</div>
            <div class="op-flex-1">{{ record.creator || '' }}</div>
            <div class="op-flex-1">{{ record.statusName || '' }}</div>
          </div>
        </div> -->
        <view class="details-table-container">
          <!-- 明细卡片列表 -->
          <view class="details-cards">
            <view class="detail-card" v-for="(record, index) in dataList" :key="index">
              <view class="card-body">
                <view class="card-row">
                  <view class="card-item">
                    <text class="item-label">提现人</text>
                    <text class="item-value">{{ record.creator || '--' }}</text>
                  </view>
                  <view class="card-item">
                    <text class="item-label">提现金额：</text>
                    <text class="item-value updating">{{ record.cashoutAmount ? `￥${record.cashoutAmount}` : '' }}</text>
                  </view>
                </view>

                <view class="card-row">
                  <view class="card-item">
                    <text class="item-label">状态：</text>
                    <text class="item-value">{{ record.statusName || '--' }}</text>
                  </view>
                  <view class="card-item">
                    <text class="item-label">实际到账：</text>
                    <text class="item-value updating">
                      {{ record.actualAmount ? '¥' + record.actualAmount : '更新中' }}
                    </text>
                  </view>
                </view>

                <view class="card-row">
                  <view class="card-item">
                    <text class="item-value">{{ formatDate(record.createTime, 'yyyy-MM-dd HH:mm:ss') }}</text>
                  </view>
                  <view class="card-item" v-if="record.businessType === 'cashout'">
                    <text class="item-label">手续费：</text>
                    <text class="item-value updating">
                      {{ record.feeAmount ? '¥' + record.feeAmount : '更新中' }}
                    </text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </section>
    </sl-scroll-page>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { Confirm } from '@/utils/dialog'
import { formatDate, handlePathV2 } from '@/utils/tools'

const ossUrl = 'MTDS/sale-tool-frontend/images/pages-business/zijintixian/'
export default {
  data() {
    return {
      ossUrl,
      walletImg: handlePathV2({ path: ossUrl + 'wallet.png' }),
      goldBgImg: handlePathV2({ path: ossUrl + 'gold-bg.png' }),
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
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    formatDate,
    async getBalance() {
      const { status, data, message } = await this.$http(
        'fundCustody/fundQueryUserBalance',
        {
          orgId: this.userInfo.orgId
        },
        { hasToast: true, loading: '数据加载中' }
      )
      if (!status) {
        this.$Toast(message)
        return
      }
      this.accountData = data
      this.accountData.availBalance = this.accountData.amount
      // this.accountData.forzenBalance = this.accountData.remark1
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
      const { status, data, message } = await this.$http('fundCustody/fundCashoutPage', {
        orgId: this.userInfo.orgId,
        ...this.params
      })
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
      const reg = /^\d+(\.\d{0,2})?$/
      if (!reg.test(value)) {
        return this.$Toast('请输入最多两位小数的数字')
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
          const { status, message } = await this.$http('fundCustody/fundCashoutAmount', {
            orgId: this.userInfo.orgId,
            cashoutAmount: this.withdrawAmount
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
  .withdraw-info {
    position: relative;
    padding: 80rpx 24rpx 0;
    background-image: linear-gradient(0deg, #f1f3f5 0%, #336dff 68%, #195aff 100%);
    .gold-bg {
      position: absolute;
      top: 0;
      right: 0;
      z-index: 0;
    }
    &__item {
      text-align: center;
      color: #fff;
      font-size: 28rpx;
      .symbol {
        margin-right: 10rpx;
      }
      .price {
        font-weight: 500;
        font-size: 44rpx;
      }
    }
    &__gap {
      width: 1px;
      height: 98rpx;
      background: #5d8bff;
    }

    .withdraw-box {
      margin-top: 34rpx;
      padding: 44rpx 48rpx 34rpx;
      background: #fff;
      border-radius: 24rpx;
      font-size: 30rpx;
      color: #333;
      .withdraw-text {
        margin-bottom: 8rpx;
      }
    }

    input {
      padding: 10rpx;
      font-size: 64rpx;
      border-bottom: 1px solid #ccc;
    }

    .btn-wrap {
      margin-top: 36rpx;
    }
  }

  .withdraw-record {
    margin: 40rpx 24rpx 0;
    .record-title {
      margin: 0 0 16rpx 24rpx;
      font-size: 32rpx;
      color: #333;
    }
    .record-note {
      margin: 0 20rpx 16rpx 20rpx;
      font-size: 24rpx;
      color: #666666;
    }
    .record-table {
      padding-bottom: 20rpx;
      text-align: center;
      font-size: 24rpx;
      color: #333;
      background: #fff;
      border-radius: 16rpx;
      .table-title {
        margin-bottom: 10rpx;
        padding: 24rpx 0;
        font-size: 30rpx;
        border-bottom: 2rpx solid #f1f1f1;
      }
      .table-line {
        padding: 20rpx 0;
        font-size: 24rpx;
        color: #666;
      }
      .table-time {
        padding-left: 24rpx;
        width: 270rpx;
        flex-shrink: 0;
        text-align: left;
      }
    }
    .details-table-container {
      overflow: hidden;
      border-radius: 20rpx;
      box-shadow: 0 2rpx 16rpx rgba(0, 0, 0, 0.04);

      // 明细卡片列表
      .details-cards {
        .detail-card {
          padding: 32rpx;
          margin-bottom: 24rpx;
          background: #ffffff;
          border: 1px solid #f0f0f0;
          border-radius: 20rpx;
          box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.06);

          &:last-child {
            margin-bottom: 0;
          }

          // 卡片头部
          .card-header {
            padding-bottom: 16rpx;
            margin-bottom: 24rpx;
            border-bottom: 1px solid #f5f5f5;
          }

          // 卡片主体
          .card-body {
            .card-row {
              display: flex !important;
              justify-content: space-between;
              margin-bottom: 16rpx;

              &:last-child {
                margin-bottom: 0;
              }
            }

            .card-item {
              display: flex;
              flex: 1;
              align-items: center;

              .item-label {
                margin-right: 12rpx;
                font-size: 26rpx;
                color: #666666;
              }

              .item-value {
                font-size: 26rpx;
                font-weight: 400;
                color: #333333;

                &.amount {
                  font-weight: 600;
                  color: #4285f4;
                }

                &.status-success {
                  font-weight: 500;
                  color: #52c41a;
                }

                &.updating {
                  color: #faad14;
                }
              }
            }
          }
        }
      }

      // 空状态
      .empty-state {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 200rpx;
      }
    }
  }
}
</style>
