import {Common, Uc} from "@/api";
import {$env, cacheToken, getToken} from "@/helper";
import {isWXWork} from "@/helper/env";
import {__request} from "@/helper/request";
import {__Error} from "@/helper/show";
import store from "@/store";
import qs from "qs";
const Config = {
  OPWFCP004: { // 经销商
    corpId: 'ww202683c96e2f019f',
    agentId: '1000097',
    subAppCode: 'OPWFCP004'
  },
  OPWFCP003: { // 集团
    corpId: 'ww912d7ef6839bbb70',
    agentId: '1000172',
    subAppCode: 'OPWFCP003'
  }
}
export const objectToStateString = (obj) => {
  const stateURLSearchParams = qs.stringify(obj)
  return stateURLSearchParams.toString().replaceAll('&', ',').replaceAll('=','|')
}
export const StateStringToObject = (str) => {
  const URLSearchParamsStr =  str.replaceAll(',', '&').replaceAll('|','=')
  return qs.parse(URLSearchParamsStr)
}

const __DEV__ = process.env.NODE_ENV==="development"

/**
 * 企业网微信授权重定向，并返回token
 * @returns Promise|void 成功的时候，直接重定向到redirectURI的URL，错误返回请求Promise
 * @param _options
 * -- corpId
 * -- agentId
 * -- subAppCode
 * -- tpPlatform
 * -- state
 * -- appCode
 * -- redirectURI
 * */
export const workWechatAuthorizationUrl = async (_options) => {
  // 企业微信应用信息
  const wechatConfig = {
    corpId: _options.corpId,
    agentId: _options.agentId,
    subAppCode: _options.subAppCode,
  }
  // state 参数对象
  const stateOption = {
    tpPlatform: _options.tpPlatform? _options.tpPlatform : 'app-cp',
    ...wechatConfig
  }
  const option = {
    ...wechatConfig,
    state: objectToStateString(stateOption) || '',
    appCode: _options.appCode,
    redirectURI: _options.redirectURI,
  }
  const resp = await __request().post(Common.authorizationUrl, option)
  if (resp.status) {
    if (__DEV__) {
      console.info( resp.data)
    }
    window.location.href = resp.data
  } else {
    if (__DEV__) {
      console.warn(resp.message || '企业微信授权链接生成失败！')
    }
    return resp
  }
}

/**
 * 第三方登录
 *
 * */

export function thirdPartyLogin(state, tpAuthCode) {
  const _URLSearchParamsObj = StateStringToObject(state)
  const params = {
    tpPlatformId: _URLSearchParamsObj.corpId+_URLSearchParamsObj.agentId,
    tpPlatform: _URLSearchParamsObj.tpPlatform,
    tpAuthCode
  }
  return new Promise((resolve, reject) => {
    __request().setHeader({
      'Content-Type': 'application/x-www-form-urlencoded',
      SubAppCode: _URLSearchParamsObj.subAppCode
    }).post(Common.thirdPartyLogin, qs.stringify(params)).then(resp => {
      if (resp && resp.status && resp.status && resp.data) {
        // await cacheToken(resp.data.token)
        resolve(resp.data.token)
      }
      reject(resp)
    })
      .catch(e => {
        // e.message || '未获取到详细错误信息，第三方登录请求失败！'
        reject(e)
      })
  })

}

export async function getCurrentUser() {
  const respUser = await __request().get(Uc.getCurrentUser, { platformType: '' })
  if(respUser && respUser.status) {
    await store.dispatch('updateUserInfo', respUser.data)
  } else {
    return respUser
  }
}


export async function workWechatAuthLogin(option, _getToken) {
  if (!option.subAppCode || !option.appCode) {
    throw Error('缺少应用编码')
  }
  const tpAuthCode = option.code || null
  const state = option?.state || null
  const subAppCode = option?.subAppCode || 'OPWFCP003'
  // TODO 定制获取token逻辑
  const token = _getToken ? _getToken() : getToken()
  if (!token) {
    if (!tpAuthCode && !state) {
      // 发起授权URL拼装请求
      const error = await workWechatAuthorizationUrl({
        ...Config[subAppCode], // TODO 获取企业微信登录配置，后续调整
        tpPlatform: 'app-cp',
        appCode: option.appCode,
        redirectURI: option.redirectURI
      })
      if (error) {
        __Error(error.message || '企业微信授权链接生成失败！')
      }
    } else if (tpAuthCode && state) {
      // 获取到code之后请求校验登录信息
      thirdPartyLogin(state, tpAuthCode).then(token => {
        if (option.callback && typeof option.callback === 'function') {
          return option.callback(token)
        }
        cacheToken(token) // TODO 默认
      }).catch(_thirdPartyLoginError => __Error(_thirdPartyLoginError?.message || '用户校验失败!'))
    }
  }
}

export default {
  data() {
    return {
      code: null
    }
  },
  async beforeRouteEnter(to, from, next) {
    // 仅仅为企业微信状态下发起授权跳转
    const token = getToken()
    if (isWXWork() && !token) {
      // 授权登录，获取token回调
      const callback = async (token) => {
        await cacheToken(token)
        // 获取用户信息
        const _userError = await getCurrentUser()
        if (_userError) {
          __Error(_userError?.message || '用户信息获取失败!')
        }
      }
      const option = {
        subAppCode: 'OPWFCP003',
        ... to.query,
        appCode: $env.AppCode,
        redirectURI: `${__DEV__ ? window.location.origin : $env.mainUrl }` + to.fullPath,
        callback
      }
      await workWechatAuthLogin(option, getToken)
    }
    next()
  }
}
