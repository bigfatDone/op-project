import Ajax from '@/request/convertors/ajax-config'
import { request } from '@/request/index'
import { getRequestConfig } from '@/helper/tool'
const ajax = config => new Ajax(config)

const FORM_INSTANCE_UPDATE = ajax().post('/workflow/form/formInstance/update')
// const GET_LOG_BY_BIZ_ID = ajax().get('/workflow/dyfoLog/:bizId/listLogByBizId')
const GET_LOG_BY_BIZ_ID = gatewayPath =>
  getRequestConfig.call(ajax, '/workflow/dyfoLog/:bizId/listLogByBizId', gatewayPath, 'get') // 创建表单
const GET_PERMISSION_BY_INSTANCEID = ajax().get('dynamicform/formInstance/getPermissionStructureByFmIdAndClType')
const GET_FORM_DATA_BY_BUSINESSKEY = ajax().get('workflow/defaultFormHandler/getFormData')

export default {
  formInstanceUpdate: params => {
    return request(FORM_INSTANCE_UPDATE, params)
  },
  // 获取日志记录
  getLogByBizId(params, gatewayPath = '') {
    return new Promise(resolve => {
      request(GET_LOG_BY_BIZ_ID(gatewayPath), params).then(res => {
        resolve(res.data)
      })
    })
  },
  getPermissionList(id) {
    return new Promise(resolve => {
      request(GET_PERMISSION_BY_INSTANCEID, {
        id: id,
        clientType: 'PC',
      }).then(res => {
        resolve(res.data)
      })
    })
  },
  getFormDataByBusinessKey(businesskey, type = 'PC') {
    return new Promise(resolve => {
      request(GET_FORM_DATA_BY_BUSINESSKEY, {
        bizId: businesskey,
        type,
      }).then(res => {
        resolve(res.data)
      })
    })
  },
}
