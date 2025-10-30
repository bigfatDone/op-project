import { EnvMode } from '@src/common/envMode'
import { uniAppH5FailedInterceptor } from '@src/mtds/uniAppH5FailedInterceptor'
import { useAwaitInterceptor, useCacheInterceptor, useDebounceInterceptor, useTimestampInterceptor } from 'axios-interceptor'
import { WebVueHashURL } from '../utils/webVueHashURL'
import { BaseURL } from '../common/baseUrl'
import { buildNoLogInterceptor } from '../common/buildNoLogInterceptor'
import { uniAppH5GetOauth2AccessToken } from './uniAppH5GetOauth2AccessToken'
import { uniAppH5GoLogin } from './uniAppH5GoLogin'
import { UserGroup } from './WxworkAppInfo'
import { ReqThirdPartyLoginResponse } from '@src/request/oauth/thirdParty/login/post'
import { getWexinLoginInfo } from './getWexinLoginInfo'
import { getWxworkLoginInfo } from './getWxworkLoginInfo'
import Cookies from 'js-cookie'
import { getWxworkAuthorization } from './getWxworkAuthorization'
import { selfAxios } from '../axios/selfAxios'
import { uniAppGetPlatform } from '../utils/uniAppGetPlatform'
import { platformInfo } from '@src/common/platformInfo'

interface UniAppInitSelfAxiosArg {
  envMode: EnvMode
  AppCode: string
  SubAppCode: string
  /** 企微部署需要区分企业环境，为了向上兼容默认部署到 shop 商场环境 */
  userGroup?: UserGroup
}

export function uniAppH5InitSelfAxios(arg: UniAppInitSelfAxiosArg) {
  const { envMode } = arg
  // baseURL
  selfAxios.defaults.baseURL = BaseURL[envMode]

  selfAxios.defaults.timeout = 120000
  // 请求头
  selfAxios.defaults.headers.common = {
    ...selfAxios.defaults.headers.common,
    AppCode: arg.AppCode,
    SubAppCode: arg.SubAppCode,
    'Oauth2-AccessToken': uniAppH5GetOauth2AccessToken()
  }
  selfAxios.defaults.headers.post = {
    ...selfAxios.defaults.headers.post,
    'Content-Type': 'application/json'
  }
  selfAxios.defaults.headers.patch = {
    ...selfAxios.defaults.headers.patch,
    'Content-Type': 'application/json'
  }
  selfAxios.defaults.headers.put = {
    ...selfAxios.defaults.headers.put,
    'Content-Type': 'application/json'
  }

  // 为get请求添加时间戳
  useTimestampInterceptor({ axios: selfAxios })

  // 请求时去重
  useDebounceInterceptor({ axios: selfAxios })

  // 请求前查看是否有缓存
  useCacheInterceptor({
    axios: selfAxios,
    isSuccessResponse(value) {
      return value.status >= 200 && value.status < 300 && value.data.status
    }
  })

  // 请求前保证请求头中 token 存在(uni-app专用)
  useAwaitInterceptor({
    axios: selfAxios,
    awaitFun: async (config) => {
      const oauth2AccessToken = uniAppH5GetOauth2AccessToken()
      if (!oauth2AccessToken) {
        const platform = uniAppGetPlatform()
        if (['web-wexin', 'web-wxwork'].includes(platform)) {
          // 如果是企微或者个微h5页面，先判断是否有授权，才获取token
          // 通过location.search是否包含code字段判断是否已经有token授权
          const url = new WebVueHashURL(location.href)
          const code = url.searchParams.get('code')
          // 企微部署需要区分企业环境，为了向上兼容默认部署到 shop 商场环境
          const userGroup = arg.userGroup ?? 'shop'
          if (code) {
            // 如果已经拥有微信授权，直接获取token
            let login: ReqThirdPartyLoginResponse
            if (platform === 'web-wexin') {
              // 个微获取登录信息
              login = await getWexinLoginInfo({ tpAuthCode: code, envMode })
            } else {
              // 企微获取登录信息
              login = await getWxworkLoginInfo({ tpAuthCode: code, envMode, userGroup })
            }
            selfAxios.defaults.headers.common = {
              ...selfAxios.defaults.headers.common,
              'Oauth2-AccessToken': login.token
            }
            platformInfo.token = login.token
            // Cookies.set('Oauth2-AccessToken', login.token)
            return {
              ...config,
              'Oauth2-AccessToken': login.token
            }
          } else {
            // 没有微信授权，通过重定向改变 url 获取授权 code
            if (platform === 'web-wexin') {
              // 个微获取授权code
              //FIXME:需要补充个人微信获取授权code的方法
            } else {
              // 通过重定向获取企微授权code
              getWxworkAuthorization({ ...arg, userGroup })
            }
          }
        } else {
          // app h5页面直接跳转登录页面
          await uniAppH5GoLogin(envMode)
        }
      }
      return config
    }
  })

  // 拦截响应数据，1、未登录跳转登录页面（uni-app专用)
  selfAxios.interceptors.response.use(
    buildNoLogInterceptor(() => {
      uniAppH5GoLogin(envMode)
    })
  )
  // 当服务器错误造成的请求错误时，取消loading并提示错误(uni-app专用)
  selfAxios.defaults.validateStatus = () => {
    return true
  }
  selfAxios.interceptors.response.use(uniAppH5FailedInterceptor)
}
