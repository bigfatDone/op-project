import { thirdPartyLogin, thirdPartyLoginCallback } from '~pkg/request-server/api/thirdPartLogin'

import { getOauth2AccessToken, getQueryString } from '@/helper/utils'
import remoteLoad from '../helper/loadScript'
import { isFeishu } from '@/helper/env'

export function useFeishuOauth(app_id, corpNo, appCode, subAppCode) {
  const { sdkReady } = useFeishuSdk()
  /// ---------------- 应用免登 部分 -------------------------
  // 处理用户免登逻辑
  async function getUserCode() {
    await thirdPartyLoginCallback({
      AppCode: appCode,
      SubAppCode: subAppCode,
      appId: app_id,
      corpNo,
      redirectUri: encodeURIComponent(window.location.href)
    })
  }

  async function getTokenFromFeishuByThirdPart() {
    console.log('\n----------[接入方网页免登处理 BEGIN]----------')
    const lj_tokenString = getOauth2AccessToken()
    if (lj_tokenString && lj_tokenString.length > 0) {
      console.log('接入方前端[免登处理]第① 步: 用户已登录，请求后端验证...')
      return lj_tokenString
    } else {
      const code = getQueryString('code')
      if (code) {
        console.log(code)
        return await requestUserAccessToken(code)
      } else {
        await getUserCode()
      }
      return ''
    }
  }
  /** 使用requestAccess获取code后获取token */
  async function getUserCodeByRequestAccess(scopeList = []) {
    const flag = await sdkReady()
    if (flag) {
      return new Promise((resolve) => {
        window.tt.requestAccess({
          scopeList,
          appID: app_id, // 网页应用必传
          success(res) {
            resolve(res.code)
          },
          fail(res) {
            console.log(`requestAccess fail: ${JSON.stringify(res)}`)
            resolve('')
          }
        })
      })
    } else {
      return ''
    }
  }
  async function getTokenFromFeishuByRequestAccess() {
    console.log('\n----------[接入方网页免登处理 BEGIN]----------')
    const lj_tokenString = getOauth2AccessToken()
    if (lj_tokenString && lj_tokenString.length > 0) {
      console.log('接入方前端[免登处理]第① 步: 用户已登录，请求后端验证...')
      return lj_tokenString
    } else {
      const code = await getUserCodeByRequestAccess()
      if (code) {
        return await requestUserAccessToken(code)
      } else {
        console.error('获取code失败')
        return ''
      }
    }
  }

  async function requestUserAccessToken(code) {
    // 获取user_access_token信息
    console.log('接入方前端[免登处理]第② 步: 去接入方服务端获取user_access_token信息')
    const response = await thirdPartyLogin({
      tpPlatform: 'app-fs',
      tpPlatformId: corpNo + app_id,
      tpAuthCode: code
    })
    console.log(response)
    if (!response.status) {
      console.log('----------[接入网页方免登处理: 接口异常 END]----------\n')
      return ''
    }
    const data = response.data
    if (data) {
      console.log('接入方前端[免登处理]第③ 步: 获取user_access_token信息')
      console.log('----------[接入网页方免登处理 END]----------\n')
      return data.token
    } else {
      console.error('接入方前端[免登处理]第③ 步: 未获取user_access_token信息')
      console.log('----------[接入网页方免登处理 END]----------\n')
      return ''
    }
  }

  return {
    getTokenFromFeishuByThirdPart,
    getTokenFromFeishuByRequestAccess
  }
}

export function useFeishuSdk() {
  async function sdkReady() {
    if (!window.h5sdk) {
      console.log('init h5sdk')
      await remoteLoad('https://lf-scm-cn.feishucdn.com/lark/op/h5-js-sdk-1.5.35.js')
    }
    if (window.h5sdk) {
      return new Promise((resolve) => {
        window.h5sdk.ready(() => {
          console.log('window.h5sdk.ready')
          resolve(true)
        })
      })
    } else {
      return false
    }
  }
  /// ---------------- JSAPI鉴权 部分 -------------------------

  return {
    sdkReady,
    isFeishu
  }
}
