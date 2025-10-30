import { EnvMode } from '@src/common/envMode'
import { WebVueHashURL } from '@src/utils/webVueHashURL'

const LoginInfo = {
  uat: 'https://aiuat.oppein.com/binding/#/pages/binding/login',
  ver: 'https://aiver.oppein.com/binding/#/pages/binding/login',
  pro: 'https://ai.oppein.com/binding/#/pages/binding/login'
}
let jumped = false
/**
 * 跳转到登录页面
 */
export function uniAppH5GoLogin(envMode: EnvMode) {
  return new Promise((resolve, reject) => {
    if (jumped) return
    jumped = true
    const url = new WebVueHashURL(LoginInfo[envMode])
    const oldUrl = new WebVueHashURL(location.href)
    oldUrl.searchParams.delete('token')
    oldUrl.searchParams.delete('Oauth2-AccessToken')
    url.searchParams.append('callbackUrl', encodeURIComponent(oldUrl.toString()))
    location.href = url.toString()
  })
}
