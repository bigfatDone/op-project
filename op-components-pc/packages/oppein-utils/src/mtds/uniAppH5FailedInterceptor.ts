import { ResponseType } from '@src/common/responseType'
import { AxiosResponse } from 'axios'

/**
 * 当服务器错误造成的请求错误时，取消loading并刷新当前页面
 * @param response
 * @returns
 */
export function uniAppH5FailedInterceptor(response: AxiosResponse<ResponseType<any>, any>) {
  if (response.status < 200 && response.status >= 300) {
    uni.hideLoading()
    uni.showToast({
      title: `服务器错误，请返回上一页重新进入。错误原因：${response.data}`
    })
  }
  return response
}
