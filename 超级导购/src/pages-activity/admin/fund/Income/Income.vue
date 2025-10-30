<template>
  <div v-if="detail" class="main">
    <div class="card">
      <div class="title">
        <img class="title-img" :src="imgList[0]" alt="" />
        <div class="title-text">活动账单</div>
        <img class="title-query" :src="imgList[2]" @click="toExplainPage('activityType')" alt="" />
      </div>
      <div class="content">
        <div class="line line-bold">
          <div class="label">活动实际收入</div>
          <div class="price">￥{{ detail.actualIncome }}</div>
        </div>
        <div class="line">
          <div class="label">客户支付金额</div>
          <div class="price">￥{{ detail.income }}</div>
        </div>
        <div class="line">
          <div class="label">手续费</div>
          <div class="price">-￥{{ detail.incomeFee }}</div>
        </div>
        <div class="line line-border">
          <div class="label">订单奖励下发</div>
          <div class="price">-￥{{ detail.orderReward }}</div>
        </div>

        <!-- 本地活动 -->
        <template v-if="[4, 5].includes(activityInfo.type)">
          <div class="line line-bold">
            <div class="label">充值剩余</div>
            <div class="price">￥{{ detail.rechargeBalance }}</div>
          </div>
          <div class="line">
            <div class="label">充值金额</div>
            <div class="price">￥{{ detail.recharge }}</div>
          </div>
          <div class="line">
            <div class="label">手续费</div>
            <div class="price">-￥{{ detail.rechargeFee }}</div>
          </div>
          <div class="line line-border">
            <div class="label">奖励支出</div>
            <div class="price">-￥{{ detail.otherReward }}</div>
          </div>
          <div class="line line-bold">
            <div class="label">本场活动应返款</div>
            <div class="price price-red">￥{{ detail.needSettle }}</div>
          </div>
        </template>
        <template v-else>
          <div class="line line-bold">
            <div class="label">总计应返款给您的商场</div>
            <div class="price price-red">￥{{ detail.needSettle }}</div>
          </div>
          <div class="tip-line">
            <div class="tip-text">{{ detail.orgNo }} {{ detail.orgName }}</div>
          </div>
        </template>
      </div>
    </div>
    <div class="card">
      <div class="title">
        <img class="title-img" :src="imgList[0]" alt="" />
        <div class="title-text">提现账单</div>
        <img class="title-query" :src="imgList[2]" @click="toExplainPage('activityType')" alt="" />
      </div>
      <div class="content">
        <div class="line line-bold">
          <div class="label">已返至微信特约商户号</div>
          <div class="price">￥{{ detail.mpcMerchant }}</div>
        </div>
        <div class="tip-line">
          <div class="guide" @click="toExplainPage('merchant')">查看提现指引</div>
        </div>

        <template v-if="detail.k3Settle">
          <div class="line line-bold">
            <div class="label">已返K3金额</div>
            <div class="price">￥{{ detail.k3Settle }}</div>
          </div>
          <div class="tip-line">
            <div class="tip-text">集团已将您的当前可提现金额转为通过K3结算，该笔金额预估一个月内返款到账，请留意您的K3账户到账情况</div>
            <div class="guide" @click="toExplainPage('k3')">查看查账指引</div>
          </div>
        </template>

        <div class="line line-bold">
          <div class="label">已成功优惠宝提现</div>
          <div class="price">￥{{ detail.withdrawn }}</div>
        </div>
        <div class="tip-line">
          <div class="guide" @click="toRecordPage('success')">查看记录</div>
        </div>

        <div class="line line-bold">
          <div class="label">优惠宝提现中</div>
          <div class="price">￥{{ detail.withdrawing }}</div>
        </div>
        <div class="tip-line line-border">
          <div class="guide" @click="toRecordPage('underway')">查看记录</div>
        </div>
        <div class="line line-bold">
          <div class="label">总计您还可提现</div>
          <div class="price price-red">￥{{ detail.canWithdraw }}</div>
        </div>
      </div>
    </div>

    <div class="btn">
      <u-button
        type="warning"
        :custom-style="{
          width: '654rpx',
          height: '88rpx'
        }"
        :disabled="!detail.canWithdraw"
        @click="showWithdrawTip = true"
      >
        立即提现
      </u-button>
    </div>
    <u-modal
      :show="showWithdrawTip"
      title="温馨提示"
      confirm-text="继续提现"
      confirm-color="#F49712"
      cancel-text="取消"
      :show-cancel-button="true"
      @confirm="toCashoutPage"
      @cancel="showWithdrawTip = false"
    >
      <div class="tip-content">
        应腾讯资金支付要求防洗黑钱行为管控，现需要系统提现功能做以下调整
        <br />
        1、单人单次提现金额不超过500元，可提现多次
        <br />
        2、每人每天提现不能超过2万元
        <br />
        3、提现金额不能低于0.3元
        <br />
        4、提现时间每天8：00-22：00
        <br />
        若账号资金过多，可次日继续提现！
      </div>
    </u-modal>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'

export default {
  data() {
    return {
      imgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/gift.png', 60, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/record.png', 60, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/query.png', 60, true)
      ],
      detail: null,
      showWithdrawTip: false,
      isLoaded: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo'])
  },
  methods: {
    async getDetail() {
      const { status, data, message } = await this.$http('activity/promotion/activityMoneyGetOrgDetails', {
        activityId: this.activityInfo.id,
        userAccountId: this.activityUser?.userActivityAccount?.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.detail = data
    },
    toRecordPage(type) {
      this.$jumpTo({
        name: 'activity-fund-Record',
        params: {
          type
        }
      })
    },
    toExplainPage(type) {
      if (type === 'activityType') {
        type = [4, 5].includes(this.activityInfo.type) ? 'local' : 'area'
      }
      this.$jumpTo({
        name: 'activity-fund-Explain',
        params: {
          type,
          mpcPay: this.detail.mpcPay
        }
      })
    },
    toCashoutPage() {
      this.$jumpTo({
        name: 'activity-fund-Cashout',
        params: {
          aid: this.activityInfo.id,
          userAccountId: this.activityUser?.userActivityAccount?.id,
          orgId: this.activityUser.businessOrgId,
          canWithdraw: this.detail.canWithdraw,
          type: 'org'
        }
      })
    }
  },
  onShow() {
    this.getDetail()
  }
}
</script>

<style lang="scss" scoped>
.main {
  padding: 20rpx 24rpx 156rpx;
  min-height: 100vh;
  background: linear-gradient(180deg, #eb7637 0%, #f5f5f5 20%, #f5f5f5 100%);
  .card {
    margin-bottom: 24rpx;
    background: #fff;
    border-radius: 16rpx;
    overflow: hidden;
    .title {
      padding: 0 28rpx;
      height: 104rpx;
      display: flex;
      align-items: center;
      border-bottom: 1px dashed #979797;
      &-img {
        margin-right: 16rpx;
        width: 38rpx;
        height: 38rpx;
      }
      &-text {
        margin-right: 14rpx;
        font-size: 36rpx;
        font-weight: bold;
        color: #333333;
        background: linear-gradient(180deg, #ffffff 20%, #ffd1c8 100%);
      }
      &-query {
        width: 34rpx;
        height: 34rpx;
      }
    }
    .content {
      padding: 32rpx 24rpx 0;
      .line {
        margin-bottom: 36rpx;
        display: flex;
        justify-content: space-between;
        color: #333;
        .price {
          color: #666;
        }
      }
      .line-bold {
        font-size: 30rpx;
        font-weight: bold;
        .price {
          color: #333;
        }
      }
      .line-border {
        padding-bottom: 36rpx;
        border-bottom: 2rpx solid #e2e2e2;
      }
      .price-red {
        color: #f25757 !important;
      }
      .tip-line {
        margin-top: -20rpx;
        margin-bottom: 36rpx;
        display: flex;
        justify-content: flex-end;
        .tip-text {
          padding-right: 90rpx;
          flex: 1;
          font-size: 24rpx;
          color: #666666;
        }
        .guide {
          font-size: 28rpx;
          color: #f58e18;
        }
      }
    }
  }
  .btn {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 24rpx 48rpx 45rpx;
    background: #f5f5f5;
  }
  .tip-content {
    padding: 26rpx 30rpx;
    font-size: 28rpx;
    color: #333;
  }
}
</style>
