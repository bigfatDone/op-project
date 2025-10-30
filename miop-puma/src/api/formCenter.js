import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
import { componentRequest } from '@/services/component-request'
const ajax = (config) => new Ajax(config)

// 建模模块
// 建模分页查询
const GET_MODEL_LIST = ajax().post('dynamicform/bizDefinition/pageFindByCriteria')
// 新增建模
const CREATE_MODEL = ajax().post('dynamicform/bizDefinition/create')

// 根据id获取单个建模数据
const GET_MODEL_INFO_BY_ID = ajax().get('dynamicform/bizDefinition/get/:id')

// 根据ids获取多个建模数据
const GET_MODEL_INFO_BY_IDS = ajax().get('dynamicform/bizDefinition/findByIds')

// 更新单个建模
const UPDATE_MODEL = ajax().put('dynamicform/bizDefinition/modify')

// 发布建模
const PUBLISH_MODEL = ajax().put('dynamicform/bizDefinition/publish')
const SYNC_DB_DATA = ajax().put('dynamicform/bizDefinition/:id/syncDbMetaData')
// 获取数据源
const GET_DATA_SOURCE_INST = ajax().get('dynamicform/bizDefinition/fetchDataSourceInstances')
const GET_DATA_SOURCE = ajax().get('dynamicform/bizDefinition/fetchDataSource/:id')
const GET_COL_META = ajax().get('dynamicform/bizDefinition/fetchColumnMeta')
const GET_TABLE_META = ajax().get('dynamicform/bizDefinition/fetchTableMeta')
// 根据ids获取多个建模数据
const GET_MODEL_DEFINITION = ajax().post('dynamicform/bizDefinition/findByIds')
const GET_FORM_DEFINITION = ajax().get('dynamicform/formDefinition/getByIdAndClientType')
const GET_FORM_DEFINITION_BY_KEY = ajax().get('dynamicform/formDefinition/findByFormKeyAndClientType')
const GET_RULE_DETAIL_BY_ID = ajax().get('dynamicform/formInstance/:id/getDetailById')

// 表单
// 根据formKey获取表单主版本信息
const GET_MAIN_FORM_VERSION = ajax().get('dynamicform/formInstance/:formKey/getMainVersionByFormKey')
// 表单列表
const GET_FORM_LIST = ajax().post('dynamicform/formDefinition/pageFindByCriteria')
// 新建表单配置
const CREATE_FORM_DEFINITION = ajax().post('dynamicform/formDefinition/create')
// 修改表单配置
const MODIFY_FORM_DEFINITION = ajax().post('dynamicform/formDefinition/modify')
// 新建表单模块配置
const CREATE_FORM_FORMMODULE = ajax().post('dynamicform/formModule/create')
// 修改表单模块配置
const MODIFY_FORM_FORMMODULE = ajax().post('dynamicform/formModule/modify')
// 表单发布
const PUBLISH_FORM = ajax().put('dynamicform/formDefinition/publishFormInstance')
// 发布表单模块
const PUBLISH_FORM_MODULE = ajax().post('dynamicform/formModule/publish')
// 根据id获取表单绑定的建模关系
const GET_FORM_BO_LIST = ajax().get('dynamicform/formBizRela/getByFormDefinitionId')
// 根据id获取表单模块绑定的建模关系
const GET_FORM_MODULE_BO_LIST = ajax().get('dynamicform/formModuleBizRela/getByFormModuleId')
// 获取表单实例key
const GET_FORM_INST_BY_KEY = ajax().get('dynamicform/formInstance/findMainVersionByFormKeyClientType')
// 保存html和divjs
const SAVE_HTML_AND_JS = ajax().post('dynamicform/formInstance/saveFormJs')
// 表单版本记录
const FORM_VERSION_LIST = ajax().post('dynamicform/formInstance/pageFindByCriteria')
// 切换表单版本
const CHANGE_FORM_VERSION = ajax().put('dynamicform/formInstance/switchToMajorVersion/:formInstanceId')
// 更新移动端表单
const UPDATE_MOBILE_FORM = ajax().put('dynamicform/formDefinition/:formDefinitionId/updateMobileForm')
// 复制表单
const COPY_FORM = ajax().post('dynamicform/formDefinition/copy')
// 根据表单ID查询建模数据
const GET_FORM_BO_RELA = ajax().get('dynamicform/formBizRela/listByFormDefinitionId')
// 修改表单绑定的建模
const UPDATE_FORM_BO = ajax().post('dynamicform/formDefinition/addBizDef')
// 导出表单配置
const EXPORT_FORM_CONFIG = ajax().get('dynamicform/formInstance/:formInstanceId/exportCfg')
// 导入表单配置
const IMPORT_FORM_CONFIG = ajax().post('dynamicform/formInstance/:formInstanceId/importCfg').format('form')

// 关键查询
// 分页查询关联查询配置
const GET_DYNAMIC_QUERY_CONFIG_LIST = ajax().post('dynamicform/dynamicQueryConfig/pageFindByCriteria')
// 新增关联查询
const ADD_DYNAMIC_QUERY_CONFIG = ajax().post('dynamicform/dynamicQueryConfig/create')
// 修改关联查询
const UPDATE_DYNAMIC_QUERY_CONFIG = ajax().put('dynamicform/dynamicQueryConfig/modify')
// 获取关联查询详情
const GET_DYNAMIC_QEURY_CONFIG_DETAIL = ajax().get('dynamicform/dynamicQueryConfig/detail/:id')
// 流水号分页查询
const GET_CRITERIA_LIST = ajax().post('dynamicform/seqNoConfig/pageFindByCriteria')
// 流水号新增
const ADD_CRITERIA = ajax().post('dynamicform/seqNoConfig/create')
// 流水号编辑
const UPDATE_CRITERIA = ajax().put('dynamicform/seqNoConfig/modify')
// 删除流水号
const DELETE_CRITERIA = ajax().delete('dynamicform/seqNoConfig/:id/delete')

// 模板管理
// 模板管理列表（分页）
const TEMPLATE_LIST = ajax().post('dynamicform/templateConfig/pageFindByCriteria')
// 根据id查找模板
const GET_TEMPLATE_BY_ID = ajax().get('dynamicform/templateConfig/detail/:id')
// 同步ftl文件内容到数据库
const UPDATE_FTL_TO_DATABASE = ajax().post('dynamicform/templateConfig/syncTemplateConfig')
// 修改模板
const MODIFY_TEMPLATE = ajax().post('dynamicform/templateConfig/modify')
// 获取应用列表
const LIST_BY_SYSTEM_PLATFORM_QRY = ajax().post('/workflow/tag/listBySystemPlatformQry')
// 新增业务数据列表设计配置
const REPORT_CREATE = ajax().post('/dynamicform/report/create')
// 获取业务数据列表设计配置列表
const REPORT_LIST = ajax().post('/dynamicform/report/pageFindByCriteria')
// 获取单个业务数据列表设计配置
const REPORT_DETAIL = ajax().get('/dynamicform/report/:id/get')
// 更新业务数据列表设计配置
const REPORT_UPDATE = ajax().post('/dynamicform/report/update')
// 删除单个业务数据列表设计配置
const REPORT_DELETE = ajax().delete('/dynamicform/report/:id/delete')
// 更新表单实例
const UPDATE_FM_INSTANCE = ajax().post('/dynamicform/formInstance/updateFmInstance')
// 根据id和clientType查询表单实例
const GET_BY_ID_FORM = ajax().get('/dynamicform/formInstance/getDetailByIdAndClientType')
// 根据id查询表单模块
const GET_BY_ID_FORM_MODULE = ajax().get('/dynamicform/formModule/getById')
// 将PC表单同步到手机表单（表单实例）
const UPDATE_MOBILE_INSTANCE_FORM = ajax().put('dynamicform/formInstance/:id/updateMobileForm')
// 表单模块管理分页查询
const FORM_MODULE_LIST = ajax().post('/dynamicform/formModule/pageFindByCriteria')
// 根据表单模块ID查询建模数据
const GET_MODULE_FORM_BO_RELA = ajax().get('dynamicform/formModuleBizRela/listByFormModuleId')
// 修改建模与表单模块关联关系
const UPDATE_MODULE_FORM_BO = ajax().put('dynamicform/formModuleBizRela/modify')
// 批量保存/修改表单模块实例关联关系
const SAVE_OR_UPDATE_MODULE_FORM = ajax().post('dynamicform/formModuleInstRela/saveOrUpdate')
// 权限设计
const GET_PERMISSION_CONFIG = ajax().get('/dynamicform/formPermission/getPermissionConfig')
const CREATE_PERMISSION_CONFIG = ajax().post('/dynamicform/formPermission/create')
const MODIFY_PERMISSION_CONFIG = ajax().post('/dynamicform/formPermission/modify')
const DELETE_PERMISSION_CONFIG = ajax().post('/dynamicform/formPermission/delete')
const GET_FORM_PERMISSION_LIST = ajax().post('/dynamicform/formPermission/pageFindByCriteria')

// 权限标签配置
const MODIFY_PERMISSION_NODE_CONFIG = ajax().post('/dynamicform/formPermissionNode/modify')
const GET_PERMISSION_NODE_CONFIG_LIST = ajax().post('/dynamicform/formPermissionNode/pageFindByCriteria')
const CREATE_OR_MODIFY_PERMISSION_NODE_CONFIG = ajax().post('/dynamicform/formPermissionNode/createOrModify')
const DELETE_PERMISSION_NODE_CONFIG = ajax().post('/dynamicform/formPermissionNode/delete')
const BATCH_UPDATE_PERMISSION_NODE_CONFIG = ajax().post('/dynamicform/formPermissionNode/batchUpdate')
const CREATE_PERMISSION_NODE_CONFIG = ajax().post('/dynamicform/formPermissionNode/create')
const LIST_AND_MERGE_PERMISSION_CONFIG = ajax().get(
  '/dynamicform/formPermissionNode/:permissionKey/listAndMergePermissionConfig'
)
// 人员脚本管理
const GET_PAGE_FIND_MULTISCRIPT = ajax().get('/workflow/config/pageFindMultiScript')

/**
 * 组件拆包
 */
export function getFormMainVersion(key) {
  return new Promise((resolve, reject) => {
    componentRequest(GET_MAIN_FORM_VERSION, {
      formKey: key,
    }).then((res) => {
      if (res.status) {
        resolve(res.data)
      } else {
        reject(res)
      }
    })
  })
}

export function getFormDefinitionByKey(params) {
  return new Promise((resolve, reject) => {
    componentRequest(GET_FORM_DEFINITION_BY_KEY, params).then((res) => {
      if (res.status) {
        resolve(res.data)
      } else {
        reject(res)
      }
    })
  })
}

export function getRuleDetailById(params) {
  return new Promise((resolve, reject) => {
    componentRequest(GET_RULE_DETAIL_BY_ID, params).then((res) => {
      if (res.status) {
        resolve(res.data)
      } else {
        reject(res)
      }
    })
  })
}

/**
 * 项目默认使用
 */
export default {
  getModeList(params) {
    return new Promise((resolve, reject) => {
      request(GET_MODEL_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createModel(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_MODEL, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getModelById(params) {
    return new Promise((resolve, reject) => {
      request(GET_MODEL_INFO_BY_ID, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getModelByIds(params) {
    return new Promise((resolve, reject) => {
      request(GET_MODEL_INFO_BY_IDS, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateModel(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_MODEL, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  publishModel(params) {
    return new Promise((resolve, reject) => {
      request(PUBLISH_MODEL, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  syncDbMetaData(params) {
    return new Promise((resolve, reject) => {
      request(SYNC_DB_DATA, { id: params }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getDataSourceInst(params) {
    return new Promise((resolve, reject) => {
      request(GET_DATA_SOURCE_INST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getColMeta(params) {
    return new Promise((resolve, reject) => {
      request(GET_COL_META, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getTableMeta(params) {
    return new Promise((resolve, reject) => {
      request(GET_TABLE_META, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getDataSource(params) {
    return new Promise((resolve, reject) => {
      request(GET_DATA_SOURCE, {
        id: params,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getModelDefinition(ids) {
    return new Promise((resolve, reject) => {
      request(GET_MODEL_DEFINITION, {
        ids,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getFormDefinition(params) {
    return new Promise((resolve, reject) => {
      request(GET_FORM_DEFINITION, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getFormDefinitionByKey(params) {
    return new Promise((resolve, reject) => {
      request(GET_FORM_DEFINITION_BY_KEY, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getRuleDetailById(params) {
    return new Promise((resolve, reject) => {
      request(GET_RULE_DETAIL_BY_ID, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getFormMainVersion(key) {
    return new Promise((resolve, reject) => {
      request(GET_MAIN_FORM_VERSION, {
        formKey: key,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  copyForm(params) {
    return new Promise((resolve, reject) => {
      request(COPY_FORM, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getFormList(params) {
    return new Promise((resolve, reject) => {
      request(GET_FORM_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getFormBoList(params) {
    return new Promise((resolve, reject) => {
      request(GET_FORM_BO_LIST, {
        formDefinitionId: params,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getFormModuleBoList(params) {
    return new Promise((resolve, reject) => {
      request(GET_FORM_MODULE_BO_LIST, {
        formModuleId: params,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createFormDefinition(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_FORM_DEFINITION, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createFormFormModule(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_FORM_FORMMODULE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifyFormDefinition(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_FORM_DEFINITION, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifyFormFormModule(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_FORM_FORMMODULE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  pushlishForm(id) {
    return new Promise((resolve, reject) => {
      request(PUBLISH_FORM, {
        id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  pushlishFormModule(params) {
    return new Promise((resolve, reject) => {
      request(PUBLISH_FORM_MODULE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateMobileForm(id) {
    return new Promise((resolve, reject) => {
      request(UPDATE_MOBILE_FORM, {
        formDefinitionId: id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getFormInstByKey(formKey, type = 'PC') {
    return new Promise((resolve, reject) => {
      request(GET_FORM_INST_BY_KEY, {
        formKey,
        clientType: type,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  saveHtmlandJs(params) {
    return new Promise((resolve, reject) => {
      request(SAVE_HTML_AND_JS, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getFormVersionList(params) {
    return new Promise((resolve, reject) => {
      request(FORM_VERSION_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  changeFormVersion(id) {
    return new Promise((resolve, reject) => {
      request(CHANGE_FORM_VERSION, {
        formInstanceId: id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getFormBoRela(params) {
    return new Promise((resolve, reject) => {
      request(GET_FORM_BO_RELA, {
        formDefinitionId: params,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateFormBo(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_FORM_BO, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getDynamicQueryList(params) {
    return new Promise((resolve, reject) => {
      request(GET_DYNAMIC_QUERY_CONFIG_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addDynamicQueryConfig(params) {
    return new Promise((resolve, reject) => {
      request(ADD_DYNAMIC_QUERY_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateDynamicQueryConfig(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_DYNAMIC_QUERY_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getDynamicQueryDetail(id) {
    return new Promise((resolve, reject) => {
      request(GET_DYNAMIC_QEURY_CONFIG_DETAIL, {}).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getCriteriaList(params) {
    return new Promise((resolve, reject) => {
      request(GET_CRITERIA_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addCriteria(params) {
    return new Promise((resolve, reject) => {
      request(ADD_CRITERIA, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateCriteria(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_CRITERIA, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deleteCriteria(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_CRITERIA, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  // template
  getTemplateList(params) {
    return new Promise((resolve, reject) => {
      request(TEMPLATE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getTemplateById(id) {
    return new Promise((resolve, reject) => {
      request(GET_TEMPLATE_BY_ID, {
        id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateFtl(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_FTL_TO_DATABASE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifyTemplate(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_TEMPLATE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  listBySystemPlatformQry(params) {
    return new Promise((resolve, reject) => {
      request(LIST_BY_SYSTEM_PLATFORM_QRY, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  reportCreate(params) {
    return new Promise((resolve, reject) => {
      request(REPORT_CREATE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  reportList(params) {
    return new Promise((resolve, reject) => {
      request(REPORT_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  reportDetail(params) {
    return new Promise((resolve, reject) => {
      request(REPORT_DETAIL, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  reportUpdate(params) {
    return new Promise((resolve, reject) => {
      request(REPORT_UPDATE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  reportDelete(params) {
    return new Promise((resolve, reject) => {
      request(REPORT_DELETE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateFmInstance(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_FM_INSTANCE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getByIdForm(params) {
    return new Promise((resolve, reject) => {
      request(GET_BY_ID_FORM, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getByIdFormModule(params) {
    return new Promise((resolve, reject) => {
      request(GET_BY_ID_FORM_MODULE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateMobileInstanceForm(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_MOBILE_INSTANCE_FORM, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },

  // 权限管理
  getFormPermissionList(params) {
    return new Promise((resolve, reject) => {
      request(GET_FORM_PERMISSION_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getFormPermissionDetail(params) {
    return new Promise((resolve, reject) => {
      request(GET_PERMISSION_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateFormPermission(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_PERMISSION_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createPermissionConfig(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_PERMISSION_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deletePermissionConfig(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_PERMISSION_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getPermissionNodeConfigList(params) {
    return new Promise((resolve, reject) => {
      request(GET_PERMISSION_NODE_CONFIG_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createPermissionNodeConfig(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_PERMISSION_NODE_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  listAndMergePermissionConfig(params) {
    return new Promise((resolve, reject) => {
      request(LIST_AND_MERGE_PERMISSION_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  batchUpdatePermissionNodeConfig(params) {
    return new Promise((resolve, reject) => {
      request(BATCH_UPDATE_PERMISSION_NODE_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res)
        } else {
          reject(res)
        }
      })
    })
  },
  deletePermissionNodeConfig(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_PERMISSION_NODE_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updatePermissionNodeConfig(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_PERMISSION_NODE_CONFIG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  pageFindMultiScript(params) {
    return new Promise((resolve, reject) => {
      request(GET_PAGE_FIND_MULTISCRIPT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  exportFormConfig(id) {
    return new Promise((resolve, reject) => {
      request(EXPORT_FORM_CONFIG, {
        formInstanceId: id,
      }).then((res) => {
        resolve(res)
      })
    })
  },
  importFormConfig(params) {
    return new Promise((resolve, reject) => {
      request(IMPORT_FORM_CONFIG, params).then((res) => {
        resolve(res)
      })
    })
  },
  getFormModuleList(params) {
    return new Promise((resolve, reject) => {
      request(FORM_MODULE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getModuleFormBoRela(params) {
    return new Promise((resolve, reject) => {
      request(GET_MODULE_FORM_BO_RELA, {
        formModuleId: params,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateModuleFormBo(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_MODULE_FORM_BO, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  saveOrUpdateModuleForm(params) {
    return new Promise((resolve, reject) => {
      request(SAVE_OR_UPDATE_MODULE_FORM, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}
