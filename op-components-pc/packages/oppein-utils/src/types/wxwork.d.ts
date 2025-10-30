declare namespace WechatMiniprogram {
  interface Wx {
    scanQRCode(option: {
      desc: 'scanQRCode desc'
      // 默认为0，扫描结果由企业微信处理，1则直接返回扫描结果，
      needResult: 0 | 1
      // 可以指定扫二维码还是条形码（一维码），默认二者都有
      scanType: ('qrCode' | 'barCode')[]
      success(res: {
        errMsg: string
        //当needResult为1时返回处理结果
        resultStr?: string
      }): void
      error(res: { errMsg: string }): void
    }): void
    agentConfig(option: {
      // 必填，企业微信的corpid，必须与当前登录的企业一致
      corpid: string
      // 必填，企业微信的应用id （e.g. 1000247）
      agentid: string
      // 必填，生成签名的时间戳
      timestamp: number
      // 必填，生成签名的随机串
      nonceStr: string
      // 必填，签名，见附录-JS-SDK使用权限签名算法
      signature: string
      //必填，传入需要使用的接口名称
      jsApiList: JsApiList[]
      success: () => void
      fail: (res: { errMsg: string }) => void
    }): void
    config(option: {
      // 必须这么写，否则wx.invoke调用形式的jsapi会有问题
      beta: true
      // 开启调试模式,调用的所有api的返回值会在客户端alert出来，若要查看传入的参数，可以在pc端打开，参数信息会通过log打出，仅在pc端时才会打印。
      debug: boolean
      // 必填，企业微信的corpID
      appId: string
      // 必填，生成签名的时间戳
      timestamp: number
      // 必填，生成签名的随机串
      nonceStr: string
      // 必填，签名，见 附录-JS-SDK使用权限签名算法
      signature: string
      // 必填，需要使用的JS接口列表，凡是要调用的接口都需要传进来
      jsApiList: JsApiList[]
    }): void
    ready: (callback: () => void) => void
    error: (callback: (err: string) => void) => void
  }
  type JsApiList = 'scanQRCode'
}
