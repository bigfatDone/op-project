import axios from 'axios'
import { buildKeyGenerator, setupCache } from 'axios-cache-interceptor'
import type { AxiosCacheInstance } from 'axios-cache-interceptor'
import requestWithToken from './interceptors/request-with-token'
import handleSetAppCode from './interceptors/set-app-code'
import retryWhenTimeout from './interceptors/retry-when-timeout'

axios.defaults.timeout = 1000 * 60 * 2

const BaseAxios = axios.create({
  withCredentials: true,
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
})
// 请求拦截（配置发送请求的信息
BaseAxios.interceptors.request.use(...requestWithToken)
BaseAxios.interceptors.request.use(...handleSetAppCode)
BaseAxios.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

const Axios: AxiosCacheInstance = setupCache(BaseAxios as any, {
  cacheTakeover: false,
  methods: ['get'],
  generateKey: buildKeyGenerator(request => ({
    method: request.method,
    url: request.url,
    params: request.params,
    data: request.data,
  })),
  headerInterpreter: () => {
    return 'not enough headers'
  },
})

Axios.interceptors.response.use(...retryWhenTimeout)
// 响应拦截（配置请求回来的信息）
Axios.interceptors.response.use(
  response => response,
  (error) => {
    return Promise.reject(error)
  },
)

const AxiosWebApi = axios.create()

export { BaseAxios, AxiosWebApi, Axios }
