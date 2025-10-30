/**
 * 请求超时，重新请求
 */
import type { CacheAxiosResponse } from 'axios-cache-interceptor'
import { Axios } from '../axios'

export default [
  (response: CacheAxiosResponse<any, any>) => response,
  (error: any) => {
    const config = error.config
    if (!config || !config.retry)
      return Promise.reject(error)

    config.__retryCount = config.__retryCount || 0

    if (config.__retryCount >= config.retry) {
      return Promise.reject(error)
    }

    config.__retryCount += 1

    const delayRetry = new Promise((resolve) => {
      setTimeout(() => resolve(false), config.retryDelay || 1000)
    })

    return delayRetry.then(() => Axios.request(config))
  },
]
