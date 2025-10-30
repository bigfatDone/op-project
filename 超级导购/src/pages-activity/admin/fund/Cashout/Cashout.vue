<template>
  <div class="fission-cashout main2">
    <div class="billMain">
      <div class="fission-info info">
        <span class="infoTitle">提现至微信</span>
        <div class="user">
          <img :src="activityUser.avatar" alt="" />
          <span>{{ activityUser.wechatNickName || activityUser.name || '暂无' }}</span>
        </div>
      </div>
      <div class="fission-money money">
        <div class="moneyBox">
          <span class="moneyTitle">提现金额</span>
          <span class="canCashout">剩余可提现¥{{ canCashout }}</span>
        </div>
        <div class="inputBox">
          <span class="symbol">¥</span>
          <input type="digit" class="input" v-model="money" placeholder="请输入金额" />
          <div class="fission-allCashout all" :class="{ isCash: canCashout > 0, noCash: canCashout <= 0 }" @click="allCashout">
            全部提现
          </div>
        </div>
        <Button class="cashout" :class="{ disabled: disabled }" @click="cashout" :disabled="disabled">确认提现</Button>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { Alert } from '@/utils/dialog'
import { getActivityAndUserInfo } from '@/pages-activity/static/index'
import env from '@/utils/env'
export default {
  data() {
    return {
      money: '',
      disabled: true,
      isCashNow: false,
      canCashout: 0,
      userAccountId: '',
      activityId: '',
      userType: '',
      countLimit: 1,
      moneyDetail: {},

      type: '',
      orgId: ''
    }
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo']),

    isBrandAccount() {
      return this.userType === 'BUSINESS_USER'
    },
    // 单次提现金额限制
    moneyLimit() {
      return 500
    },
    // 单日提现金额限制
    moneyLimitDay() {
      return 20000
    }
  },
  watch: {
    money(value) {
      const v = value ? parseFloat(value) : 0
      if (v < 0) {
        this.$Toast('提现金额不能小于0')
        this.disabled = true
        return
      }
      this.disabled = false
    }
  },
  onLoad(query) {
    if (query.type === 'org') {
      this.type = query.type
      this.orgId = query.orgId
      this.canCashout = parseFloat(query.canWithdraw)
    } else {
      this.userType = query.userType
    }
    this.activityId = query.aid
    this.userAccountId = query.userAccountId
    this.getMoneyInfo()
  },
  methods: {
    // 全部提现
    allCashout() {
      if (this.canCashout <= 0) {
        return
      }
      this.money = this.canCashout * 1
    },
    // 个人奖励提现
    personalCashout() {
      const data = {
        userAccountId: this.userAccountId,
        withdrawalMoney: this.money,
        desc: '金额提现'
      }
      return this.$http('activity/promotion/userActivityWithdraw', data, {
        headers: {
          appid: env.appid
        },
        loading: true
      })
    },
    // 商场提现
    orgCashout() {
      const data = {
        activityId: this.activityId,
        orgId: this.orgId,
        userAccountId: this.userAccountId,
        withDrawMoney: this.money
      }
      return this.$http('activity/promotion/orgWithdraw', data, {
        headers: {
          appid: env.appid
        },
        loading: true
      })
    },
    // 提现
    async cashout() {
      if (this.isCashNow) {
        return
      }
      if (this.disabled) {
        return
      }

      this.money = parseFloat(this.money)
      if (this.money > this.canCashout) {
        Alert('当前提现金额大于可提现金额请重新输入', '好的')
        return
      }
      if (this.money > this.moneyLimit) {
        Alert(`单次提现金额不可超过${this.moneyLimit}元`, '好的')
        return
      }

      // if (this.moneyDetail.withdrawalCount >= this.countLimit) {
      //   Alert('已达提现次数上线，今日可提现次数为0', '好的')
      //   return
      // }
      if (this.moneyDetail.withdrawalMoney >= this.moneyLimitDay) {
        Alert(`您今日累计提现金额已达${this.moneyLimitDay}元，请明日再提现！`, '好的')
        return
      }
      const hours = new Date().getHours()
      if (hours < 8 || hours > 22) {
        Alert('请于每日8：00-22：00发起提现', '好的')
        return
      }

      this.isCashNow = true
      let res
      if (this.type === 'org') {
        res = await this.orgCashout()
      } else {
        res = await this.personalCashout()
      }
      const { status, message } = res
      this.isCashNow = false
      if (!status) {
        if (message.includes('今日提现用户过多')) {
          Alert(
            message,
            () => {
              uni.navigateBack()
            },
            '好的'
          )
          return
        }
        return this.$Toast(message)
      }
      if (this.userType === 'CUSTOMER_USER') {
        Alert(
          '提现发起成功, 收到您的提现发起，提现金额将在24小时内发放到您的微信零钱中！若提现失败，将会返回到您的可提现余额中。',
          () => {
            uni.navigateBack()
          },
          '我知道了'
        )
      } else {
        Alert(
          '提现成功',
          () => {
            uni.navigateBack()
          },
          '好的'
        )
      }
      getActivityAndUserInfo(this.activityInfo.id)
    },

    // 获取提现信息
    async getMoneyInfo() {
      const { status, data, message } = await this.$http('activity/money/getUserMoneyInfoByUserAccountId', {
        userAccountId: this.userAccountId
      })
      if (!status) {
        return message && this.$Toast(message)
      }
      this.moneyDetail.withdrawalCount = data.withdrawalCount
      this.moneyDetail.withdrawalMoney = data.withdrawalMoney
      if (this.type !== 'org') {
        this.canCashout = data.canWithdrawalMoney
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.billMain {
  height: 100vh;
  background-color: #fff;
}
.info {
  background: #fff;
  padding: 1.8em 1.8em !important;
  display: flex;
  justify-content: space-between;
  flex-direction: column;
  .infoTitle {
    color: #666666;
    margin-bottom: 12px;
  }
  .user {
    display: flex;
    align-items: center;
    width: 100%;
    border-bottom: 1px solid #eeeeee;
    padding-bottom: 1em;
    color: #333333;
    font-size: 16px;
    img {
      width: 1.5em;
      height: 1.5em;
      margin-right: 0.5em;
    }
  }
}
.money {
  background: #fff;
  padding: 0 1.8em !important;
  display: flex;
  justify-content: space-between;
  flex-direction: column;
  .moneyBox {
    margin-bottom: 0.5em;
  }
  .moneyTitle {
    color: #666666;
    margin-bottom: 12px;
    margin-right: 1.5em;
  }
  .canCashout {
    color: #d18c4f;
    font-size: 12px;
  }
  .inputBox {
    border-bottom: 1px solid #eeeeee;
    margin-bottom: 1.6em;
    display: flex;
    align-items: center;
    padding-bottom: 0.5em;
    .symbol {
      font-size: 20px;
      color: #333333;
      margin-right: 0.2em;
      width: 10%;
    }
    .input {
      background: #fff;
      font-size: 19px;
      color: #333333;
      outline: none;
      border: none;
      width: 65%;
    }
    .all {
      width: 25%;
      height: 2.2em;
      background: #fff;
      border-radius: 2em;
      font-size: 14px;
      text-align: center;
      line-height: 2.2em;
    }
    .isCash {
      color: #f58e18;
      border: 1px #f58e18 solid;
    }
    .noCash {
      color: #999999;
      border: 1px #999999 solid;
    }
  }
}
.cashout {
  display: block;
  width: 100%;
  margin: 0 auto;
  background: #f58e18;
  font-size: 16px;
  color: #fff;
  border-radius: 2em;
}
.disabled {
  background: #d8d8d8;
}
</style>
