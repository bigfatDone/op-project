/**
 * Created by Zyy.
 * User: zouyingyang@qq.com
 * Date: 2018/9/15
 * Time: 14:12
 * Desc: 返回码统一处理
 */
// TODO: 增加统一提示错误
import { Message } from 'element-ui'
import { getAuthPageUrl } from '@/helper/constant'
import { removeCacheToken } from '../utils'

export default [
  (response) => {
    if (response && ['110001', '110013', '110016'].join(',').indexOf(response.data.code) !== -1) {
      removeCacheToken()
      window.location = getAuthPageUrl(response.data.data)
      // if (process.env.NODE_ENV === 'development') {
      //   window.location =
      //     response.data.data + encodeURIComponent(location.href) + `&AppCode=${appCode}&SubAppCode=${subAppCode}`
      // } else {
      // }
    } else if (response.data.code && !(response.data.code === '200' || response.data.code === '100000')) {
      let message =
        response.data.message || response.data.msg || response.data.exception || response.data.errMsg || '未知异常'
      // 导入模版提示使用其他提示框
      Message({
        dangerouslyUseHTMLString: true,
        message: `${message}`,
        type: 'error',
        duration: 3000,
        showClose: true,
      })
      Promise.reject(message)
    }
    return response
  },
  (error) => {
    const response = error.response
    if (response && ['110001', '110013', '110016'].join(',').indexOf(response.data.code) !== -1) {
      removeCacheToken()
      window.location = getAuthPageUrl(response.data.data)
      // if (process.env.NODE_ENV === 'development') {
      //   window.location =
      //     response.data.data + encodeURIComponent(location.href) + `&AppCode=${appCode}&SubAppCode=${subAppCode}`
      // } else {
      //   window.location = loginParams + '&client_redirect_uri=' + encodeURIComponent(location.href)
      // }
    } else {
      let message =
        response.data.message || response.data.msg || response.data.exception || response.data.errMsg || '未知异常'
      Message({
        dangerouslyUseHTMLString: true,
        message: `${message}`,
        type: 'error',
        duration: 3000,
        showClose: true,
      })
    }
    Promise.reject(error)
  },
]
