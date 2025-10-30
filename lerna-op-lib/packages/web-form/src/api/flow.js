import Ajax from '@/request/convertors/ajax-config'
import { request } from '@/request/index'
const ajax = config => new Ajax(config)
const GET_ATTACHMENTS = ajax().post(
  '/assp-portal-eureka/assp/subsidyInspector/v1/getAttachments'
)
const GET_NEXT_SEQ_NO_BY_ALIAS = ajax().get(
  'dynamicform/seqNoConfig/:alias/getNextSeqNoByAlias'
)
const FLOW_INST_LIST_BY_ES = ajax().post(
  '/workflow/processInstance/pageFindActiveByES'
)
export default {
  getAttachments(data) {
    return new Promise(resolve => {
      request(GET_ATTACHMENTS, data).then(res => {
        resolve(res)
      })
    })
  },
  getNextSeqNoByAlias(alias) {
    return new Promise(resolve => {
      request(GET_NEXT_SEQ_NO_BY_ALIAS, {
        alias,
      }).then(res => {
        resolve(res)
      })
    })
  },
  // 通过es接口获取获取流程实例id
  getFlowInstListByEs(params) {
    return new Promise((resolve, reject) => {
      request(FLOW_INST_LIST_BY_ES, params).then(res => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}
