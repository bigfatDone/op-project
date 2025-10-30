import Ajax from '@/request/convertors/ajax-config'
import { request } from '@/request/index'
const ajax = config => new Ajax(config)

const GET_FORM_BY_KEY = ajax().get('/dynamicform/formInstance/findMainVersionByFormKeyClientType')
const GET_V2_FORM_BY_KEY = ajax().get('/dynamicform/v2/formInstance/findMainVersionByFormKeyClientType')
const GET_FORM_BY_ID = ajax().get('/dynamicform/formInstance/getByIdAndClientType')
const GET_FORM_DEFINE_BY_ID = ajax().get('/dynamicform/formInstance/getDetailByIdAndClientType')
// 获取关联查询详情
const GET_DYNAMIC_QEURY_CONFIG_DETAIL = ajax().get('/dynamicform/dynamicQueryConfig/getByAlias/:alias')

// 子表数据导入
const SUB_TABLE_IMPORT = ajax().post('/dynamicform/func/excelToMap').format('form')

// 子表通用模板导出
const SUB_TABLE_EXPORT_MODEL = ajax().post('/dynamicform/func/exportSubTableImportTmp').setResponseType('blob')

export default {
  getFormByKey(key, type = 'PC') {
    return new Promise(resolve => {
      request(GET_FORM_BY_KEY, {
        formKey: key,
        clientType: type.toLocaleUpperCase(),
      }).then(res => {
        resolve(res.data)
      })
    })
  },
  getV2FormByKey(params) {
    return new Promise(resolve => {
      request(GET_V2_FORM_BY_KEY, params).then(res => {
        resolve(res.data)
      })
    })
  },
  getFormById(id, type = 'PC') {
    return new Promise(resolve => {
      request(GET_FORM_BY_ID, {
        id: id,
        clientType: type.toLocaleUpperCase(),
      }).then(res => {
        resolve(res.data)
      })
    })
  },
  getFormDefineById(id, type = 'PC') {
    return new Promise(resolve => {
      request(GET_FORM_DEFINE_BY_ID, {
        id: id,
        clientType: type.toLocaleUpperCase(),
      }).then(res => {
        resolve(res.data)
      })
    })
  },
  getDynamicQueryDetail(alias) {
    return new Promise((resolve, reject) => {
      request(GET_DYNAMIC_QEURY_CONFIG_DETAIL, {
        alias: alias,
      }).then(res => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  exportSubExcelModel(dataColumns) {
    return new Promise((resolve, reject) => {
      request(SUB_TABLE_EXPORT_MODEL, {
        dataColumns,
      }).then(res => {
        resolve(res)
      })
    })
  },
  importSubExcel(file, query, id) {
    return new Promise((resolve, reject) => {
      request(SUB_TABLE_IMPORT, {
        file,
        dataColumns: query,
        formInstanceId: id,
      }).then(res => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}
