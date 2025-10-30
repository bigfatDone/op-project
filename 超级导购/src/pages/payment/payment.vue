<template>
  <div class="payment-content op-p-lg">
    <text class="op-font-base op-color-333">支付跳转中...</text>
  </div>
</template>
<script>
export default {
  /**
   * 生命周期函数--监听页面加载
   */
  data() {
    return {
      orderId: '',
      openid: ''
    }
  },
  onLoad(options) {
    // console.log('this.$bi_collector', this.$bi_collector.BIOption)
    if (!options.orderId) {
      // console.log(options)
      this.$Toast('缺少订单信息: orderId', () => {
        this.$back()
      })
    } else {
      const wxSession = this.$storage.getItem('WX_SESSION')
      const openid = wxSession.openid || this.$bi_collector.BIOption.openid
      this.orderId = options.orderId
      this.openid = openid
      this.requestPayment()
    }
  },
  methods: {
    /**
     * 订单校验
     */
    checkParam() {
      return new Promise(async (resolve, reject) => {
        if (!this.orderId || !this.openid) {
          // console.log('orderId:' + this.orderId + '| openid:' + this.openid)
          this.$Toast('缺少订单信息', () => {
            this.$back()
          })
          reject()
        } else {
          resolve(true)
        }
      })
    },
    async requestPayment() {
      await this.checkParam()
      // url: '/payment/public/cashier/wechat/wechatMiniProgram?orderId=',
      const { status, data, message } = await this.$http('common/getWxPayment', {
        orderId: this.orderId,
        openid: this.openid,
        AppCode: 'PAYC',
        SubAppCode: 'PAYCMP003'
      })
      if (status) {
        wx.requestPayment({
          timeStamp: data.timeStamp,
          nonceStr: data.nonceStr,
          package: data.package,
          signType: data.signType,
          paySign: data.paySign,
          success: (res) => {
            this.$back()
          },
          fail: (res) => {
            this.$back()
          }
        })
      } else {
        this.$Toast(message || '支付初始化失败', () => {
          this.$back()
        })
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.payment-content {
  text-align: center;
}
</style>
