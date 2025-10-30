import { reqMpCreateJsApiSignature } from '@src/request/appcenter/anonymous/wx/mp/createJsApiSignature/post'

let scriptPromise: Promise<unknown>
// 欧派营销公众号列表
// interface WechatApp {
//   appid: string
//   name: string
// }
// export const wechatAppList: Record<EnvMode, WechatApp> = {
//   uat: {
//     appid: 'wxea839011f5c8c680',
//     name: '欧派大家居'
//     // bindingType: 'OPUCPC001_WX_SERVICE_NO'
//   },
//   ver: {
//     appid: 'wx336e815492665354',
//     name: '欧派家居集团官方'
//     // bindingType: 'OPUCPC001_WX_SERVICE_NO'
//   },
//   pro: {
//     appid: 'wx8d7014ccc8432f8d',
//     name: '欧派营销支持'
//     // bindingType: 'OPUCPC001_WX_SERVICE_NO'
//   }
// }
/**
 * 初始化微信中的全局变量wx
 * 企微部署需要区分企业环境，为了向上兼容默认部署到 shop 商场环境
 * @returns
 */
export async function uniAppH5InitWexin(appid: string) {
  if (scriptPromise) return await scriptPromise
  const script = document.createElement('script')
  script.src = 'https://res2.wx.qq.com/open/js/jweixin-1.6.0.js'
  scriptPromise = new Promise((resolve, reject) => {
    script.addEventListener('load', async (e) => {
      // 默认部署到商场环境
      // const appid = wechatAppList[envMode].appid
      const params = {
        appid,
        url: location.href.split('#')[0]
      }
      try {
        // 获取签名
        const signature = await reqMpCreateJsApiSignature(params)
        const jsApiList: WechatMiniprogram.JsApiList[] = ['scanQRCode']
        // 为该应用进行wx使用认证
        wx.config({
          beta: true,
          debug: false,
          appId: appid,
          timestamp: signature.timestamp,
          nonceStr: signature.nonceStr,
          signature: signature.signature,
          jsApiList
        })
        wx.ready(async () => {
          resolve(true)
        })
        wx.error((err) => {
          throw new Error(`微信config初始化失败:${err}`)
        })
      } catch (error) {
        throw new Error('获取微信-JS-SDK签名失败')
      }
    })
  })
  document.head.appendChild(script)
  return await scriptPromise
}
