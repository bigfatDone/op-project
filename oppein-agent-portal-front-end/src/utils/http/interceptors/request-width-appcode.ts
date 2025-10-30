import { SUB_APP_CODE, APP_CODE } from '@/constant/system'
import { InternalAxiosRequestConfig } from 'axios'
export default [
  (config: InternalAxiosRequestConfig) => {
    config.headers['SubAppCode'] = SUB_APP_CODE
    config.headers['AppCode'] = APP_CODE
    return config
  },
  (error: Error) => {
    return Promise.reject(error)
  },
]
