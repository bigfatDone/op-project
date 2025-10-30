import { pcGoLogin } from './pcGoLogin'
import { AxiosResponse } from 'axios'
import { BaseURL, EnvMode, ResponseType, selfAxios, uniAppH5GetOauth2AccessToken } from '..'
import { buildNoLogInterceptor } from '@src/common/buildNoLogInterceptor'
import { useCacheInterceptor, useDebounceInterceptor, useTimestampInterceptor } from 'axios-interceptor'

interface PcInitSelfAxiosArg {
  envMode: EnvMode
  AppCode: string
  SubAppCode: string
}
export function pcInitSelfAxios(arg: PcInitSelfAxiosArg) {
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

  // 拦截响应数据，1、未登录跳转登录页面（uni-app专用)
  selfAxios.interceptors.response.use(
    buildNoLogInterceptor((response: AxiosResponse<ResponseType<any>, any>) => {
      pcGoLogin(envMode, response, arg.AppCode, arg.SubAppCode)
    })
  )
}
