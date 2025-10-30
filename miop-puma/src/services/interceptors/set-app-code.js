import { subAppCode, appCode } from '@/helper/constant'
export default [
  (config) => {
    config.headers['SubAppCode'] = subAppCode
    config.headers['AppCode'] = appCode
    return config
  },
  (error) => Promise.reject(error),
]
