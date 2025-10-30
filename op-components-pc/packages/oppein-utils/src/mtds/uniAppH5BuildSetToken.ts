import { EnvMode } from '@src/common/envMode'
import { selfAxios } from '@src/axios/selfAxios'
import { ReqThirdPartyLoginResponse } from '@src/request/oauth/thirdParty/login/post'
import { uniAppGetPlatform } from '@src/utils/uniAppGetPlatform'
import { WebVueHashURL } from '@src/utils/webVueHashURL'
import { getWexinLoginInfo } from './getWexinLoginInfo'
import Cookies from 'js-cookie'
import { getWxworkLoginInfo } from './getWxworkLoginInfo'
import { getWxworkAuthorization } from './getWxworkAuthorization'
import { uniAppH5GoLogin } from './uniAppH5GoLogin'
import { UserGroup } from './WxworkAppInfo'

interface BuildH5SetTokenArg {
  envMode: EnvMode
  AppCode: string
  SubAppCode: string
  userGroup: UserGroup
}
/**
 * 创建mtds token设置方法
 * 缺少个微获取授权code的分支
 * 在axios拦截器中实现了相同的逻辑
 * @param arg 根据运用的项目传入对应的AppCode和SubAppCOde
 */
// export function uniAppH5BuildSetToken(arg: BuildH5SetTokenArg) {
//   return async () => {
//     const { envMode, userGroup } = arg
//     const platform = uniAppGetPlatform()
//     if (['web-wexin', 'web-wxwork'].includes(platform)) {
//       // 如果是企微或者个微h5页面，先判断是否有授权，才获取token
//       // 通过location.search是否包含code字段判断是否已经有token授权
//       const url = new WebVueHashURL(location.href)
//       const code = url.searchParams.get('code')

//       if (code) {
//         // 如果已经拥有微信授权，直接获取token
//         let login: ReqThirdPartyLoginResponse
//         if (platform === 'web-wexin') {
//           // 个微获取登录信息
//           login = await getWexinLoginInfo({ tpAuthCode: code, envMode })
//         } else {
//           // 企微获取登录信息
//           login = await getWxworkLoginInfo({ tpAuthCode: code, envMode, userGroup })
//         }
//         selfAxios.defaults.headers.common = {
//           ...selfAxios.defaults.headers.common,
//           'Oauth2-AccessToken': login.token
//         }
//         Cookies.set('Oauth2-AccessToken', login.token)
//       } else {
//         // 没有微信授权，通过重定向改变 url 获取授权 code
//         if (platform === 'web-wexin') {
//           // 个微获取授权code
//           //FIXME:需要补充个人微信获取授权code的方法
//         } else {
//           // 企微获取授权code
//           getWxworkAuthorization({ ...arg, userGroup })
//         }
//       }
//     } else {
//       // app h5页面直接跳转登录页面
//       await uniAppH5GoLogin(envMode)
//     }
//   }
// }
