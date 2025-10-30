// JS验签接口
import Ajax from '../services/convertors/ajax-config'
import { request } from '../index'
const ajax = (config) => new Ajax(config)

const JS_API_SIGNATURE = ajax().post('/appcenter/anonymous/wx/mp/createJsApiSignature')
const AGENT_JS_API_SIGNATURE = ajax().post('/appcenter/anonymous/wx/cp/createAgentJsApiSignature')
const JS_API_SIGNATURE_WXWORK = ajax().post('/appcenter/anonymous/wx/cp/createJsApiSignature')
// 获取js验签
export const JsApiSignature = (params) => {
  return new Promise((resolve, reject) => {
    request(JS_API_SIGNATURE, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}

export const AgentJsApiSignature = (params) => {
  return new Promise((resolve, reject) => {
    request(AGENT_JS_API_SIGNATURE, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}

export const WxworkJsApiSignature = (params) => {
  return new Promise((resolve, reject) => {
    request(JS_API_SIGNATURE_WXWORK, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
