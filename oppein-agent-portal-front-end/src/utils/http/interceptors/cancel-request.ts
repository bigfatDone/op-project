import axios from 'axios'

import { InternalAxiosRequestConfig } from 'axios'
// 创建一个 CancelToken 源
const cancelTokenSource = axios.CancelToken.source()

export { cancelTokenSource }
// 请求拦截器
export default [
  (config: InternalAxiosRequestConfig) => {
    if (config.url === '/oauth/logout') {
      return config
    }
    // 将取消令牌添加到请求配置中
    config.cancelToken = cancelTokenSource.token
    return config
  },
  (error: Error) => {
    return Promise.reject(error)
  },
]
