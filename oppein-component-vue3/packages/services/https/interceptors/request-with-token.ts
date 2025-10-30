import { getOauth2AccessToken } from '@oppein-component-plus/utils'
import type { InternalAxiosRequestConfig } from 'axios'

export default [
  (config: InternalAxiosRequestConfig<any>) => {
    const token = getOauth2AccessToken()
    if (token) {
      config.headers['Oauth2-AccessToken'] = token
    }
    return config
  },
  (error: any) => Promise.reject(error),
]
