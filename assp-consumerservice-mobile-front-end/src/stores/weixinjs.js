import { defineStore } from 'pinia'
import {__POST} from "../service/request";

async function initializeWeixinJS() {
  if(typeof wx.config !== "function") return
  const { VITE_WX_MP_APP_ID: appid,  VITE_WX_MP_REDIRECT_URL: url, VITE_WX_MP_REDIRECT_URL_PROD: urlProd } = import.meta.env
  // console.log(appid,  url)
  const { data } = await __POST('/appcenter/anonymous/wx/mp/createJsApiSignature', {
    appid,
    url: import.meta.env.VITE_USER_NODE_ENV === "development" ? url: urlProd
  })
  return new Promise((resolve, reject) => {
    wx.config({
      debug: import.meta.env.VITE_USER_NODE_ENV === "development", // 开启调试模式,调用的所有 api 的返回值会在客户端 alert 出来，若要查看传入的参数，可以在 pc 端打开，参数信息会通过 log 打出，仅在 pc 端时才会打印。
      appId: data.appid, // 必填，公众号的唯一标识
      timestamp: data.timestamp, // 必填，生成签名的时间戳
      nonceStr: data.nonceStr, // 必填，生成签名的随机串
      signature: data.signature,// 必填，签名
      jsApiList: [
        'chooseImage',
        'uploadImage',
        'downloadImage',
        'getLocalImgData',
        'startRecord',
        'stopRecord',
        'onVoiceRecordEnd',
        'onVoicePlayEnd',
        'uploadVoice',
        'playVoice',
        'scanQRCode'
      ] // 必填，需要使用的 JS 接口列表
    });
    wx.ready(function () {
      console.log('==============>', wx)
      resolve(wx)
    })
    wx.error(function (error) {
      console.log('--------------', error)
      reject(error)
    })
  })
}

export const useWeiXinJs = defineStore('weixinjs', {
  state: () => ({
    instance: null
  }),
  actions: {
    async init() {
      if (this.instance) {
        // Instance already exists, return it
        return this.instance
      }

      // Instance does not exist, initialize it
      const sdkInstance = await initializeWeixinJS()

      console.log(sdkInstance)

      // Commit instance to state
      this.instance = sdkInstance

      // Return instance
      return sdkInstance
    }
  }
})
