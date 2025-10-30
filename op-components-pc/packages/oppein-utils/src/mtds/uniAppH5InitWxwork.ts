import { reqCreateAgentJsApiSignature } from '@src/request/appcenter/anonymous/wx/cp/createAgentJsApiSignature/post'
import { reqCreateJsApiSignature } from '@src/request/appcenter/anonymous/wx/cp/createJsApiSignature/post'

let scriptPromise: Promise<unknown>

/**
 * 初始化企微中的全局变量wx
 * @returns
 */
export async function uniAppH5InitWxwork(arg: { agentId: string; corpId: string }) {
  if (scriptPromise) return await scriptPromise
  const script = document.createElement('script')
  script.src = 'https://res.wx.qq.com/wwopen/js/jsapi/jweixin-1.0.0.js'
  scriptPromise = new Promise((resolve, reject) => {
    script.addEventListener('load', async (e) => {
      const { corpId, agentId } = arg
      const params = {
        corpId,
        agentId,
        url: location.href.split('#')[0]
      }
      try {
        // 获取签名
        const signature = await reqCreateJsApiSignature(params)
        const jsApiList: WechatMiniprogram.JsApiList[] = ['scanQRCode']
        // 为该应用进行wx使用认证
        wx.config({
          beta: true,
          debug: false,
          appId: corpId,
          timestamp: signature.timestamp,
          nonceStr: signature.nonceStr,
          signature: signature.signature,
          jsApiList
        })
        wx.ready(async () => {
          try {
            const agentConfig = await reqCreateAgentJsApiSignature(params)
            // 注入应用身份
            // 在集团端采用了同一个企业账号，多个应用入口，对应不同环境的应用
            // 在商场端采用不同企业账号对应不同的环境，每个账号有各自的应用
            wx.agentConfig({
              corpid: corpId,
              agentid: agentId,
              timestamp: agentConfig.timestamp,
              nonceStr: agentConfig.nonceStr,
              signature: agentConfig.signature,
              jsApiList,
              success() {
                resolve(true)
              },
              fail(err) {
                throw new Error(`企微应用初始化失败:${err.errMsg}`)
              }
            })
          } catch (error) {
            throw new Error('获取企微-应用签名失败')
          }
        })
        wx.error((err) => {
          throw new Error(`企微config初始化失败:${err}`)
        })
      } catch (error) {
        throw new Error('获取企微-JS-SDK签名失败')
      }
    })
  })
  document.head.appendChild(script)
  return await scriptPromise
}
