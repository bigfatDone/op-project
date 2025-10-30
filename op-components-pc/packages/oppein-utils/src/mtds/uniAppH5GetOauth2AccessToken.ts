import { platformInfo } from '@src/common/platformInfo'
import { WebVueHashURL } from '@src/utils/webVueHashURL'
import Cookies from 'js-cookie'
/**
 * h5页面获取token
 */
export function uniAppH5GetOauth2AccessToken() {
  const platformToken = platformInfo.token
  const cookieToken = Cookies.get('Oauth2-AccessToken')
  const hrefUrl = new WebVueHashURL(location.href)
  const hrefToken = hrefUrl.searchParams.get('token')
  const hrefOauth2AccessToken = hrefUrl.searchParams.get('Oauth2-AccessToken')
  const oauth2AccessToken = hrefToken || hrefOauth2AccessToken || cookieToken || platformToken || ''
  return oauth2AccessToken
}
