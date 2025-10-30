import { AxiosResponse } from 'axios'
import { EnvMode, ResponseType, WebVueHashURL } from '..'
let jumped = false
export const pcGoLogin = (envMode: EnvMode, response: AxiosResponse<ResponseType<any>, any>, AppCode: string, SubAppCode: string) => {
  if (jumped) return
  window.parent.postMessage({ type: 'goLogin', data: response.data.data }, '*')
  jumped = true
  const oldUrl = new WebVueHashURL(location.href)
  oldUrl.searchParams.delete('token')
  oldUrl.searchParams.delete('Oauth2-AccessToken')
  location.href = response.data.data + encodeURIComponent(oldUrl.toString()) + `&AppCode=${AppCode}&SubAppCode=${SubAppCode}`
}
