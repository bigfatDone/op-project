import { getToken } from '@/utils/browser'
import { InternalAxiosRequestConfig } from 'axios'
export default [
  (config: InternalAxiosRequestConfig) => {
    const token = getToken()
    if (token) {
      config.headers['Oauth2-AccessToken'] = token
    }
    return config
  },
  (error: Error) => Promise.reject(error),
]
