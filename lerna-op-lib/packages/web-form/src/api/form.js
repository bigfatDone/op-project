import { Loading } from 'element-ui'
import Ajax from '@/request/convertors/ajax-config'
import { request } from '@/request/index'
const ajax = config => new Ajax(config)
const GET_BY_ALIAS = ajax().get(
  '/assp-portal-eureka/form/customDialog/v1/getByAlias'
)
const GET_BY_ALIAS2 = ajax().get(
  '/assp-portal-eureka/form/customDialog/v1/getByAlias2'
)
const GET_BY_ALIAS_CQ = ajax().post(
  '/assp-portal-eureka/form/customQuery/v1/getByAlias'
)
const GET_LIST_DATA = ajax().post(
  '/assp-portal-eureka/form/customChart/v1/getListData'
)
const GET_ASSP_INSTANCE_LIST = ajax().post(
  '/assp-portal-eureka/assp/activityApplyBase/v1/getApplyByCon'
)
const GET_RECORD_INSTANCE_LIST = ajax().post(
  '/assp-portal-eureka/assp/activityApplyBase/v1/listJson' // ?isBatch=false&isMobile=true
)
const FLOW_INST_LIST_BY_ES = ajax().post(
  '/workflow/processInstance/v2/pageFindActive'
) // 根据表单数据分页查询流程实例数据
export default {
  getInstanceList(data) {
    return new Promise(resolve => {
      request(GET_ASSP_INSTANCE_LIST, data).then(res => {
        resolve(res.data)
      })
    })
  },
  getFlowInstListByEs(data) {
    return new Promise(resolve => {
      request(FLOW_INST_LIST_BY_ES, data).then(res => {
        resolve(res.data)
      })
    })
  },
  getRecordInstanceList(data, isBatch = false, isMobile = true) {
    return new Promise(resolve => {
      request(GET_RECORD_INSTANCE_LIST, data, {
        isBatch,
        isMobile,
      }).then(res => {
        resolve(res)
      })
    })
  },
  getByAlias(alias) {
    return new Promise(resolve => {
      request(GET_BY_ALIAS, {
        alias,
      }).then(res => {
        resolve(res.data)
      })
    })
  },
  // 该接口返回的配置不会进行大写处理
  getByAlias2(alias) {
    return new Promise(resolve => {
      request(GET_BY_ALIAS2, {
        alias,
      }).then(res => {
        resolve(res.data)
      })
    })
  },
  getByAliasCq(alias, cb) {
    return new Promise(resolve => {
      request(GET_BY_ALIAS_CQ, {
        alias,
      }).then(res => {
        resolve(res.data)
      })
    })
  },
  selectQuery(customQuery, cb) {
    const queryUrl =
      customQuery.dsType == 'dataSource'
        ? '/assp-portal-eureka/form/customQuery/v1/doQueryBase64'
        : customQuery.url
    let REQUEST_URL = null
    const alias = customQuery.alias
    const requestType = customQuery.requestType
      ? customQuery.requestType
      : 'GET'
    let queryData = customQuery.queryData ? customQuery.queryData : ''
    queryData = Base64.encode(queryData)
    let currentPage = customQuery.currentPage ? customQuery.currentPage : 1
    if (customQuery.dsType == 'dataSource') {
      REQUEST_URL = ajax().get(queryUrl)
      return new Promise(resolve => {
        request(REQUEST_URL, {
          queryData: queryData,
          page: currentPage,
          alias: alias,
        }).then(res => {
          resolve(res.data)
        })
      })
    }
    if (requestType == 'POST' && customQuery.dsType == 'restful') {
      REQUEST_URL = ajax().post(queryUrl)
      return new Promise(resolve => {
        request(REQUEST_URL, customQuery.pageBean).then(res => {
          resolve(res.data)
        })
      })
    }
    if (requestType == 'GET' && customQuery.dsType == 'restful') {
      REQUEST_URL = ajax().get(queryUrl)
      return new Promise(resolve => {
        request(REQUEST_URL, customQuery.pageBean).then(res => {
          resolve(res.data.row ? res.data : { rows: res.data })
        })
      })
    }
  },
  backendValidate(data, cb) {
    let loadingInstance = Loading.service({ fullscreen: true }) //开始
    let params = {}
    if (data.submitFormData == 'true') {
      let formElementAry = document.getElementsByName('online-form')
      if (formElementAry && formElementAry.length == 1) {
        let frmInst = formElementAry[0].__vue__
        params = frmInst.data
      }
    }
    const REQUEST_URL = ajax().post(data.url + data.param)
    return new Promise(resolve => {
      request(REQUEST_URL, params)
        .then(res => {
          resolve(res.data)
          loadingInstance.close()
        })
        .catch(error => {
          loadingInstance.close()
        })
    })
  },
  getListData(alias, params) {
    const GET_LIST_DATA = ajax().post(
      '/assp-portal-eureka/form/customChart/v1/getListData?alias=' + alias
    )
    return new Promise(resolve => {
      request(GET_LIST_DATA, params).then(res => {
        resolve(res.data)
      })
    })
  },
}
