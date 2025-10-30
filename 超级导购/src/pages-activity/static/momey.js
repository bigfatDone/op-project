import { Toast, Alert } from '@/utils/dialog'

// 获取微信支付配置（小程序）
function wxRequest(url) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: url,
      method: 'GET',
      success(res) {
        console.log(res)
        if (res.data.status) {
          resolve(res.data.data)
        } else {
          reject(res)
          // this.vm.$log.error('PAY_URL_ERROR', res)
        }
      },
      fail(err) {
        reject(err)
        // this.vm.$log.error('PAY_URL_ERROR_1', err)
      }
    })
  })
}

function wxOrderPay(payConfig) {
  console.log(JSON.stringify(payConfig), 'payConfig')
  return new Promise((resolve, reject) => {
    try {
      if (!wx.requestPayment) {
        Alert('微信版本过低，无法支付，请更新微信版本！')
        return reject()
      }
      wx.requestPayment({
        //相关支付参数
        timeStamp: payConfig.timeStamp,
        nonceStr: payConfig.nonceStr,
        package: payConfig.package,
        signType: payConfig.signType,
        paySign: payConfig.paySign,
        //小程序微信支付成功的回调通知
        success: function (res) {
          console.log(res, '支付成功')
          resolve(res)
        },
        //小程序支付失败的回调通知
        fail: (res) => {
          console.log(res, '支付失败')
          reject(res)
          if (!res.errMsg.includes('cancel')) {
            // this.vm.$log.error('PAY_ERROR', res)
          }
        }
      })
    } catch (err) {
      console.log(err)
      Alert(err.toString())
    }
  })
}

export const wxPay = async function (paymentUrl) {
  // paymentUrl = `${paymentUrl}&openid=${openid}`
  try {
    // step1: 获取支付订单配置
    const payConfig = await wxRequest(paymentUrl)
    // step2: 支付
    const rs = await wxOrderPay(payConfig)
    if (rs) {
      return true
    }
  } catch (e) {
    Toast(e.message || '支付失败！')
    return false
  }
}
