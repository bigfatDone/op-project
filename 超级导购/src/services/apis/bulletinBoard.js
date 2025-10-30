import Ajax from '../convertors/ajax-config'
import env from '@/utils/env'

const ajax = (config) => new Ajax(config)
const config = {
  baseURL: env.biUrl
}
const header = {
  ENV: process.env.VUE_APP_NODE_ENV_TYPE.toLowerCase(),
  version: 'v20210425'
}

// 检验看板权限
export const checkBulletinBoardPermissions = ajax().post('/ucenterapi/internal/menu/checkUserMenuToPost')

// 获取看板数据
export const getCustomerInfo = ajax(config).setHeaders(header).get('/databoard/supersalesreport/customerInfo')

// 获取用户下门店列表
export const getShopList = ajax(config).setHeaders(header).get('/databoard/common/getShop')
