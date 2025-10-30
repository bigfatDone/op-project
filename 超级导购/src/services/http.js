import { Toast } from '@/utils/dialog.js'
import { merge, getOauth2AccessToken, asyncdDelay, isUndefined, isString, removeUserinfo, btnCollector } from '@/utils/tools.js'
import { toLoginPage } from '@/utils/uniapi.js'
import { NOT_LOGIN_CODE, ACCESS_TOKEN, CUSTOMER_TOKEN } from '@/utils/_var.js'
import { showLoading, hideLoading } from '@/utils/loading.js'
import Storage from '@/utils/storage.js'
import store from '@/store'
import env from '@/utils/env'

const noData = {
  status: false,
  data: null,
  message: ''
}

// 获取错误信息
const getErrorMessage = (url) => {
  return {
    400: '请求错误',
    401: '未授权，请登录',
    403: '服务器拒绝访问',
    404: `请求地址不存在:${url}`,
    408: '请求超时',
    500: '服务器内部错误',
    501: '服务器未实现',
    502: '网关错误',
    503: '服务不可用',
    504: '网关超时',
    505: 'HTTP版本不受支持'
  }
}

// 请求白名单，放置不需要token的接口
const whiteList = [
  '/oauth/thirdParty/login', // B端微信授权登录
  '/oauth/verifyCode', // 发送验证码
  '/oauth/mobile/login' // 验证码登录B端
]

/**
 * 等待获取token 最多等待5秒
 * @param {Number} ms 等待间隔时间 毫秒
 * @returns token
 */
export const waitForToken = async function (ms = 100) {
  let token = getOauth2AccessToken()
  let timmer = 5000 // 最多等待5秒
  while (!token && timmer > 0) {
    await new Promise((resolve) => {
      setTimeout(() => {
        resolve(ms)
      }, ms)
    })
    // await asyncdDelay(ms)
    timmer -= ms
    token = getOauth2AccessToken()
  }
  return token
}

/**
 * 发送请求
 * @param {String} url 请求地址
 * @param {Object} data 接口参数
 * @param {Object} header 头部配置
 */
export const uniRequest = async (config) => {
  // 请求URL
  const baseURL = config.url.includes('http') ? '' : config.baseURL ? config.baseURL : env.gateway

  const params = config.data || config.params

  /**
   * options 数据请求的额外配置
   * @param {String, Boolean} options.hasToast 是否需要弹出错误提示 默认为 true
   * @param {String, Boolean} options.loading 是否需要加载动画 默认为 false 入参字符串时为loading文字提示
   */
  const { options } = config
  let hasToast = isUndefined(options?.hasToast) ? true : options.hasToast
  const loading = isUndefined(options?.loading) ? false : options.loading
  const headers = options?.headers || options?.header || {}

  const requestConfig = {
    url: baseURL + config.url,
    header: {
      'Content-Type': 'application/json;charset=UTF-8',
      AppCode: env.appCode,
      SubAppCode: env.subAppCode
    },
    method: config.method ? config.method.toLocaleUpperCase() : 'GET',
    data: params,
    dataType: config.dataType || 'json',
    responseType: config.responseType || 'text',
    withCredentials: config.withCredentials || false
  }
  // 处理大括号参数
  if (requestConfig.url.includes('{') && requestConfig.url.includes('}')) {
    try {
      const data = requestConfig.data
      for (const k of Object.keys(data)) {
        const str = `{${k}}`
        if (requestConfig.url.includes(str)) {
          requestConfig.url = requestConfig.url.replace(str, data[k].toString())
          delete data[k]
        }
      }
      requestConfig.data = data
    } catch (e) {
      throw new Error('参数替换错误')
    }
  }

  if (requestConfig.method === 'GET') {
    requestConfig.header['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8'
  }

  if (!headers['Oauth2-AccessToken']) {
    // 如果参数传入了token，则不需要再获取token
    if (!whiteList.includes(config.url) && !config.url.includes('anonymous')) {
      // 获取token并设置在header
      const token = await waitForToken()
      if (token) {
        requestConfig.header['Oauth2-AccessToken'] = token
        requestConfig.header['token'] = token
      } else {
        const rs = {
          status: false,
          data: null,
          message: env.envVersion === 'release' && env.nodeEnvType === 'PRO' ? '网络异常...' : '获取token失败'
        }
        loading && hideLoading()
        return Promise.resolve(rs)
      }
    } else {
      delete requestConfig.header['Oauth2-AccessToken']
      delete requestConfig.header['token']
    }
  }
  // 合并header
  merge(requestConfig.header, config.header)
  merge(requestConfig.header, headers) // 这个headers可能入了新的token 所以要放在后面。

  return new Promise((resolve) => {
    // 请求成功
    const handleSuccess = async (_res = {}) => {
      const res = _res
      const { status, code, message } = res.data
      // 非正常状态都上报埋点
      if (String(code) !== '100000' && config.url !== '/collections/anonymous/bi/collector') {
        btnCollector(`sale-tool-http-error-${code}`, { responseData: res?.data, requestData: config })
      }

      // 201401 用户已经绑定其他第三方信息, 请勿重复绑定 重复绑定不提示
      // 已绑定其他应用先解绑再进行当前应用绑定
      if (['201401'].includes(code)) {
        /* #ifdef MP-WEIXIN */
        await store.dispatch('unbindThirdPartyByMainUserId')
        await store.dispatch('bindThirdParty')
        /* #endif */
        hasToast = false
      }

      // loading处理
      loading && hideLoading()

      /* #ifdef H5 */
      // 如果存在C端token 则跳过登录验证
      const customerToken = Storage.getItem(CUSTOMER_TOKEN)
      if (customerToken) {
        resolve(res)
        return
      }
      /* #endif */

      // 400 401 403 404 408 500 501 502 503 504 505 错误码处理
      // 请求错误，但是走了成功的流程，这里修复
      if (['400', '401', '403', '404', '408', '500', '501', '502', '503', '504', '505'].includes(`${status}`) || !code) {
        res.data = {
          ...res.data,
          status: false,
          message: getErrorMessage(config.url)[status]
        }
        resolve(res)
        return
      }

      let codeList = []
      if (requestConfig.url.includes('ucenterapi/internalMtdsWeb/login/getAccountLoginVerify')) {
        codeList = NOT_LOGIN_CODE.filter((x) => x !== '110001') //把身份未验证的信息返回（// 获取账号登录校验信息）
        hasToast = false
      } else {
        codeList = NOT_LOGIN_CODE
      }
      if (codeList.includes(String(code))) {
        Storage.setItem(ACCESS_TOKEN, null)
        // 针对返回码的提示处理
        if (['110001', '510302', '110013', '110014', '110019', '110034'].includes(`${code}`)) {
          hasToast = false
        }

        await asyncdDelay(10)
        hasToast && message && Toast(message)

        // 针对返回码的业务逻辑处理
        // 110034 表示账号未激活 弹出激活弹窗
        // 110014 表示手机号/微信绑定的手机号未在系统中找到主账号 弹出弹窗
        // 110019 账号被禁用
        if (['110034', '110014', '110019'].includes(code)) {
          resolve(res)
          return
        }

        // 510302 表示小程序应用未关联主账户 所以直接跳转到登录页
        if (['510302'].includes(code)) {
          // 清除用户相关信息
          removeUserinfo()
          // 设置应用为未绑定
          store.commit('setIsBindMp', 'NO')
          await asyncdDelay(200)
          toLoginPage()
          resolve(res)
          return
        }
        /* #ifdef MP-WEIXIN */
        await store.dispatch('autoLogin')
        /* #endif */
        /* #ifdef H5 */
        await asyncdDelay(200)
        toLoginPage()
        /* #endif */

        resolve(res)
        return
      }

      // 错误提示
      if (res.data.hasOwnProperty('status') && !status) {
        await asyncdDelay(10)
        hasToast && Toast(message || '未知异常')
      }

      resolve(res)
    }

    // 请求失败
    const handleFail = (error) => {
      if (error && error.response) {
        error.message = getErrorMessage(error.response.config.url)[error.response.status]
        hasToast && Toast(`【${error.response.status}】${error.message}`)

        if (config.url !== '/collections/anonymous/bi/collector') {
          // 请求异常上报
          btnCollector(`sale-tool-http-syserror-${error?.response?.status || '系统异常'}`, {
            responseData: error.response,
            requestData: config
          })
        }
      }
      // loading处理
      loading && hideLoading()

      // 这里让系统错误也能跑到正常流程
      resolve({
        ...noData,
        ...error,
        status: false
      })
    }

    requestConfig.success = handleSuccess
    requestConfig.fail = handleFail

    // loading处理
    loading && showLoading(isString(loading) ? loading : '')

    uni.request(requestConfig)
  })
}
