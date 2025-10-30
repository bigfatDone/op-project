interface MpResponse extends WechatMiniprogram.RequestSuccessCallbackResult {
  /** 支付宝、钉钉独有 */
  headers: WechatMiniprogram.IAnyObject
  status: number
}

interface MpRequestConfig extends WechatMiniprogram.RequestOption {
  /** 仅支付宝、钉钉小程序独有 */
  headers?: WechatMiniprogram.IAnyObject
}

declare let swan: any

declare let my: any

declare let dd: any

declare module 'axios/lib/utils'
declare module 'axios/lib/core/settle'
declare module 'axios/lib/helpers/buildURL'
declare module 'axios/lib/core/buildFullPath'
declare module 'axios/lib/core/createError'
