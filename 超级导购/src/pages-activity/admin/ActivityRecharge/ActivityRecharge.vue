<template>
  <div class="wrap">
    <div class="content">
      <template v-if="rechargeSuccess">
        <div class="success">
          <div class="success-text">充值成功！</div>
          <div class="success-btn" @click="toIndex">返回员工工作台</div>
        </div>
      </template>
      <template v-else-if="!isRecharge">
        <div class="recharge-form content-section">
          <div class="content-title">
            <img class="img" :src="imgList[0]" alt="" />
            本次充值金额
          </div>
          <div class="input-wrap">
            <u-input v-model="rechargeNumber" type="digit" class="recharge-input" placeholder="请输入充值金额"></u-input>
            元
            <div class="comfirm-btn" @click="getQrCode(true)">刷新金额</div>
          </div>
          <div class="pay-btn-wrap">
            <div class="pay-btn op-m-r-lg" @click="rechargeNow">立即支付</div>
            <div class="pay-btn" @click="handleShowQrCode">他人代付</div>
          </div>
          <div v-show="showQrCode">
            <div class="qrcode-wrap">
              <img v-if="qrCode" :src="qrCode" alt="" :show-menu-by-longpress="true" />
            </div>
            <div class="qrcode-tip">
              说明：更换金额后，请点击刷新金额按钮刷新二维码
              <br />
              请截图保存至相册后，使用微信扫码支付
            </div>
          </div>
        </div>
        <div class="content-section">
          <div class="content-title content-title-border">
            <img class="img" :src="imgList[1]" alt="" />
            温馨提示
          </div>
          <div class="tip-content">
            <div class="middle-text">
              系统默认充值金额为200元，可手动修改，请根据实际需求充值。
              <br />
              若需要其他同事扫码充值，请截图后使用微信扫码支付。
            </div>
            <div class="tip-content-title">充值金额用途：</div>
            <div class="middle-text">
              1.浏览报名秒杀售卡等裂变奖励（员工及客户均可获得，谁转发谁受益）；
              <br />
              2.直播间红包（客户直播间领取，可提现至零钱）；
              <br />
              3.充值金额发完即止。
              <br />
            </div>
          </div>
        </div>
      </template>

      <template v-if="!isRecharge || (isRecharge && rechargeSuccess)">
        <div class="record-title">充值记录</div>
        <div class="record-table content-section">
          <div class="table-title op-flex">
            <div class="op-flex-1">充值金额</div>
            <div class="op-flex-1">充值时间</div>
            <div class="op-flex-1">充值人</div>
          </div>
          <div v-for="(record, index) in rechargeDetail.rechargeRecordList" :key="index" class="table-line op-flex">
            <div class="op-flex-1">￥{{ record.amount }}</div>
            <div class="op-flex-1">
              {{ record.time | formatDate('YYYY/MM/DD HH:mm') }}
            </div>
            <div class="op-flex-1">{{ record.userName }}</div>
          </div>
        </div>
      </template>
    </div>
    <Debug></Debug>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath, pageCollector, getQrCodeContent, isObject, asyncdDelay } from '@/utils/tools'
import { wxPay } from '@/pages-activity/static/momey'
import { getQrCodeCreate } from '@/pages-activity/static/index'
import env from '@/utils/env'
export default {
  data() {
    return {
      query: {},
      imgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/recharge/2.png', 750, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/recharge/3.png', 750, true)
      ],

      isRecharge: false, // 是否是扫码进入进行充值操作
      rechargeDetail: {},
      rechargeNumber: 200.0,
      qrCode: '',
      rechargeSuccess: false,
      showQrCode: false
    }
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo'])
  },
  async onLoad(query) {
    let options = this.$deepClone(query)
    if (options?.scene) {
      // 二维码扫码充值。
      this.isRecharge = true

      const sceneData = await getQrCodeContent(query.scene)
      // console.log('sceneData', sceneData)
      if (isObject(sceneData)) {
        options = { ...options, ...sceneData }
      }
    }
    // 是否设置了埋点ID，有则进行一次浏览埋点
    const opCollectId = options?.opCollectId || ''
    opCollectId && pageCollector(opCollectId, options)

    this.query = options
    this.initStart()
  },
  methods: {
    initStart() {
      if (this.isRecharge) {
        this.recharge()
      } else {
        this.getQrCode()
      }

      this.getRechargeDetail()
    },
    // 获取充值记录
    async getRechargeDetail() {
      if (!this.activityUser?.userActivityAccount?.id) {
        return
      }
      const { status, data, message } = await this.$http('activity/promotion/activityMoneyGetDetails', {
        activityId: this.activityInfo.id,
        userAccountId: this.activityUser.userActivityAccount.id
      })
      if (status) {
        this.rechargeDetail = data
      } else {
        message && this.$Toast(message)
      }
    },
    async getQrCode(loading) {
      const reg = /^\d+(\.\d{0,2})?$/
      if (!reg.test(this.rechargeNumber)) {
        return this.$tools.toast('请输入最多两位小数的数字')
      }
      if (this.rechargeNumber <= 0) {
        return this.$tools.toast('充值金额必须大于0')
      }
      // if (this.rechargeNumber < 200) {
      //   return this.$tools.toast('单次充值最小金额为200元')
      // }
      if (loading) {
        this.$showLoading('生成中...')
      }
      asyncdDelay(500)
      // 生成小程序码
      const { qrcodeUrl } = await getQrCodeCreate('pages-activity/admin/ActivityRecharge/ActivityRecharge', {
        aid: this.activityInfo?.id,
        userAccountId: this.activityUser?.userActivityAccount?.id,
        appUserId: this.activityUser?.appUser?.id,
        payMoney: this.rechargeNumber
      })
      this.$hideLoading()
      if (!qrcodeUrl) {
        return this.$Toast('生成失败')
      }
      this.qrCode = handlePath(qrcodeUrl)
      console.log(this.qrCode, 'qrcode')
    },
    rechargeNow() {
      this.showQrCode = false
      this.recharge()
    },
    // 充值
    async recharge() {
      let rechargeData = {}
      if (this.isRecharge) {
        rechargeData = {
          activityId: this.query.aid,
          userAccountId: this.query.userAccountId,
          appUserId: this.query.appUserId,
          payMoney: this.query.payMoney
        }
      } else {
        if (this.rechargeNumber <= 0) {
          return this.$tools.toast('充值金额必须大于0')
        }
        rechargeData = {
          activityId: this.activityInfo.id,
          userAccountId: this.activityUser?.userActivityAccount?.id,
          appUserId: this.activityUser?.appUser?.id,
          payMoney: this.rechargeNumber
        }
      }
      const { status, data, message } = await this.$http('activity/promotion/rechargePay', rechargeData, {
        headers: {
          appid: env.appid
        }
      })
      if (!status) {
        message && this.$Toast(message)
      }

      const paymentUrl = `${data}&openid=${this.$bi_collector.BIOption.openid}`

      const rs = await wxPay(paymentUrl)
      if (!rs) {
        return
      }

      this.rechargeSuccess = true
      this.getRechargeDetail()
    },
    toIndex() {
      if (this.isRecharge) {
        this.$promotionTools.businessLoginProcess()
      } else {
        uni.navigateBack()
      }
    },
    async handleShowQrCode() {
      if (!this.qrCode) {
        await this.getQrCode()
      }
      this.showQrCode = true
    }
  }
}
</script>

<style lang="scss" scoped>
.wrap {
  padding-top: 24rpx;
  background: #f7f7f7;
  overflow: hidden;
  font-size: 28rpx;
}
.recharge-form {
  overflow: hidden;
  .input-wrap {
    padding: 0 24rpx;
    display: flex;
    align-items: center;
    .recharge-input {
      margin-right: 10rpx;
      flex: 1;
      border-bottom: 2rpx solid;
      font-size: 44rpx;
      font-weight: bold;
    }
    .comfirm-btn {
      margin-left: 60rpx;
      width: 180rpx;
      height: 74rpx;
      line-height: 74rpx;
      color: #fff;
      background: #f58e18;
      border-radius: 38rpx;
      text-align: center;
    }
  }
  .pay-btn-wrap {
    margin: 40rpx 0;
    display: flex;
    justify-content: center;
    text-align: center;
    .pay-btn {
      width: 180rpx;
      height: 74rpx;
      line-height: 74rpx;
      color: #fff;
      background: #f58e18;
      border-radius: 38rpx;
      text-align: center;
    }
  }
  .qrcode-wrap {
    margin: 10rpx auto 38rpx;
    width: 296rpx;
    height: 296rpx;
    border: 1px solid #eaeaea;
    img {
      width: 100%;
      height: 100%;
    }
  }
  .qrcode-tip {
    padding-bottom: 40rpx;
    text-align: center;
  }
}
.content {
  padding: 0 24rpx;
  box-sizing: border-box;
  color: #333;
  &-section {
    margin-bottom: 24rpx;
    background: #ffffff;
    border-radius: 12rpx;
  }
  &-title {
    padding: 40rpx 24rpx;
    display: flex;
    align-items: center;
    font-weight: 600;
    .img {
      margin-right: 10rpx;
      width: 40rpx;
      height: 40rpx;
    }
  }
  &-title-border {
    border-bottom: 1px solid #e6e6e6;
  }
  .tip-content {
    padding: 30rpx 32rpx;
    line-height: 48rpx;
    color: #666;
    &-title {
      margin-top: 30rpx;
      font-weight: bold;
    }
  }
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
.success {
  padding: 100rpx 0 250rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  &-text {
    padding: 20rpx 0 30rpx;
    font-size: 36rpx;
  }
  &-btn {
    width: 608rpx;
    height: 110rpx;
    line-height: 110rpx;
    background: linear-gradient(180deg, #fd7f2d 0%, #f15e42 100%);
    border-radius: 55rpx;
    font-size: 36rpx;
    color: #ffffff;
  }
}
</style>
