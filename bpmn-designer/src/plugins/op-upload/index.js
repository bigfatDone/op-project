import { OssUpload } from '@oppein-lib/op-upload'
import {$env, getToken} from "@/helper";
const install = (Vue) => {
  const upload = new OssUpload({
    baseURL: $env.gatewayUrl,
    appCode: $env.AppCode,
    subAppCode: $env.SubAppCode,
    token:  getToken(), // getCookie('Oauth2-AccessToken') ||
  })
  Vue.prototype.$upload = upload
}

export default {
  install,
}
