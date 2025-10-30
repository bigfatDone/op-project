import { OssUpload } from '@oppein-lib/op-upload'
import baseUrl from '@/services/baseUrl'
import { appCode, subAppCode } from '@/helper/constant'
import { getCookie } from '@/helper/cookieExpand'
const install = (Vue) => {
  const upload = new OssUpload({
    baseURL: baseUrl.apigateway,
    appCode: appCode,
    subAppCode: subAppCode,
    token: getCookie('Oauth2-AccessToken'),
  })
  Vue.prototype.$upload = upload
}

export default {
  install,
}
