import { AxiosResponse } from 'axios'
import { ResponseStatus } from './responseStatus'
import { ResponseType } from './responseType'
/**
 * 创建响应拦截器，身份未认证跳转登录页面
 * @param response
 * @returns
 */
export const buildNoLogInterceptor = (goLogin: (response: AxiosResponse<ResponseType<any>, any>) => void) => {
  return (response: AxiosResponse<ResponseType<any>, any>) => {
    if ([ResponseStatus.authenticationTimeout, ResponseStatus.accountRemoved].includes(response.data.code)) {
      return goLogin(response)
    } else {
      return response
    }
  }
}
