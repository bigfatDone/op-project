import { JsApiSignature, AgentJsApiSignature, WxworkJsApiSignature } from '~pkg/request-server/api/public'
import { isWx, isWxwork, isMiniProgram, inBrowser } from '@/helper/env'
import loadScript from '@/helper/loadScript'
const JS_API_LIST = ['checkJsApi', 'chooseImage', 'getLocalImgData']
if (inBrowser) {
  window.__wxConfig__ = false
}
export function useWxJsSdk(jsApiList = []) {
  const _jsApiList = JS_API_LIST.concat(jsApiList)
  async function initWeChatConfig(appid, debug = false) {
    if (!window.wx) {
      await loadScript('https://res2.wx.qq.com/open/js/jweixin-1.6.0.js')
    }
    const href = window.location.href.split('#')[0]
    const res = await JsApiSignature({
      appid: appid,
      url: href
    }).catch((err) => {
      throw new Error('获取微信JS-SDK签名失败')
    })
    const signatureData = res.data
    wx.config({
      beta: true,
      debug: debug,
      jsApiList: _jsApiList,
      appId: appid,
      timestamp: signatureData.timestamp,
      nonceStr: signatureData.nonceStr,
      signature: signatureData.signature
    })
    return new Promise((resolve, reject) => {
      wx.ready(() => {
        window.__wxConfig__ = true
        resolve(true)
      })
      wx.error((err) => {
        throw new Error(`微信config初始化失败:${err}`)
      })
    })
  }

  async function initWxWrokConfig(corpId, agentId, debug = false) {
    if (!window.wx) {
      await loadScript('https://res.wx.qq.com/wwopen/js/jsapi/jweixin-1.0.0.js')
    }
    const params = {
      corpId,
      agentId,
      url: location.href.split('#')[0]
    }
    const res = await WxworkJsApiSignature(params).catch((err) => {
      throw new Error('获取微信JS-SDK签名失败')
    })
    const signatureData = res.data
    wx.config({
      beta: true,
      debug: debug || false,
      jsApiList: _jsApiList,
      appId: corpId,
      timestamp: signatureData.timestamp,
      nonceStr: signatureData.nonceStr,
      signature: signatureData.signature
    })

    return new Promise((resolve, reject) => {
      wx.ready(async () => {
        const res = await AgentJsApiSignature(params).catch((err) => {
          throw new Error('获取企业微信JS-SDK签名失败')
        })
        const agentSignatureData = res.data
        // 注入应用身份
        // 在集团端采用了同一个企业账号，多个应用入口，对应不同环境的应用
        // 在商场端采用不同企业账号对应不同的环境，每个账号有各自的应用
        wx.agentConfig({
          corpid: corpId,
          agentid: agentId,
          timestamp: agentSignatureData.timestamp,
          nonceStr: agentSignatureData.nonceStr,
          signature: agentSignatureData.signature,
          jsApiList: _jsApiList,
          success() {
            window.__wxConfig__ = true
            resolve(true)
          },
          fail(err) {
            throw new Error(`企微应用初始化失败:${err.errMsg}`)
          }
        })
      })
      wx.error((err) => {
        throw new Error(`微信config初始化失败:${err}`)
      })
    })
  }

  async function wxCheckJsApi(apiList) {
    return new Promise((resolve) => {
      wx.checkJsApi({
        jsApiList: apiList, // 需要检测的JS接口列表，所有JS接口列表见附录2,
        success: function (res) {
          // 以键值对的形式返回，可用的api值true，不可用为false
          // 如：{"checkResult":{"chooseImage":true},"errMsg":"checkJsApi:ok"}
          const { checkResult } = res
          resolve(checkResult)
        }
      })
    })
  }

  return {
    initWeChatConfig,
    initWxWrokConfig,
    wxCheckJsApi,
    isWx,
    isWxwork,
    isMiniProgram
  }
}
