import { showNotify } from 'vant'
import { AxiosResponse } from 'axios'

const EXCEPT_NOTIFY_CODE = ['212008']

export default [
  (response: AxiosResponse) => {
    if (!response) {
      return Promise.reject('系统未知异常')
    }
    if (response.data.code && !(response.data.code === '200' || response.data.code === '100000')) {
      const message =
        response.data.message ||
        response.data.msg ||
        response.data.exception ||
        response.data.errMsg ||
        '未知异常'
      // 导入模版提示使用其他提示框
      if (!EXCEPT_NOTIFY_CODE.includes(response.data.code)) {
        showNotify({ type: 'danger', message: message })
      }
      return Promise.reject(message)
    }
    return response
  },
  (error: Error) => {
    const message = error.message || '未知异常'
    showNotify({ type: 'danger', message: message })
    Promise.reject(error)
  },
]
