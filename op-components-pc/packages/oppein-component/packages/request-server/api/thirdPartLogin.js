import Ajax from '../services/convertors/ajax-config'
import { request } from '../index'
const ajax = (config) => new Ajax(config)

export const thirdPartyLogin = (params) => {
  return request(ajax().post('/oauth/thirdParty/login').format('url'), params)
}

export const thirdPartyLoginCallback = (params) => {
  return request(ajax().get('/appcenter/anonymous/fs/oauth2/authorization').format('url'), params)
}
