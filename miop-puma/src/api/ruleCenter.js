import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
import { componentRequest } from '@/services/component-request'
const ajax = (config) => new Ajax(config)

// 中台规则数据增删改查
// 分页获取规则数据
const GET_RULE_DATA = ajax().post('dynamicform/rule/pageFindByCriteria')
// 新增规则数据
const ADD_RULE_DATA = ajax().post('dynamicform/rule/create')
// 修改规则数据
const MODIFY_RULE_DATA = ajax().put('dynamicform/rule/update')
// 删除规则数据
const DELETED_RULE_DATA = ajax().delete('dynamicform/rule/:id/delete')
// 导入规则数据
const IMPORT_RULE_DATA = ajax().post('dynamicform/rule/import').format('form')
// 导出规则数据
const EXPORT_RULE_DATA = ajax().setResponseType('blob').get('dynamicform/rule/export')
// 清空规则数据
const BATCHDEL_RULE_DATA = ajax().post('dynamicform/rule/batchDel')
// FIXME: ASSP业务草稿规则数据增删改查
// 分页获取规则数据
const ASSP_GET_RULE_DATA = ajax().post('assp-portal-eureka/assp/subsidiesFormRule/v1/listJson')
// 新增规则数据
const ASSP_ADD_RULE_DATA = ajax().post('assp-portal-eureka/assp/subsidiesFormRule/v1/save')
// 修改规则数据
const ASSP_MODIFY_RULE_DATA = ajax().post('assp-portal-eureka/assp/subsidiesFormRule/v1/save')
// 删除规则数据
const ASSP_DELETED_RULE_DATA = ajax().post('assp-portal-eureka/assp/subsidiesFormRule/v1/remove')
// 导入规则数据
const ASSP_IMPORT_RULE_DATA = ajax().post('assp-portal-eureka/assp/subsidiesFormRule/v1/importExcel').format('form')
// 导出规则数据
const ASSP_EXPORT_RULE_DATA = ajax().setResponseType('blob').get('assp-portal-eureka/assp/subsidiesFormRule/v1/export')
// 清空规则数据
const ASSP_BATCHDEL_RULE_DATA = ajax().get('assp-portal-eureka/assp/subsidiesFormRule/v1/removeByProjectId')
// 部署规则
const DEPLOY_RULE_DATA = ajax().put('dynamicform/rule/deploy')
// 获取表单定义下的规则数据
const GET_RULE_DATA_BY_FORM = ajax().get('dynamicform/rule/getByFormKeyVersion')
// 校验规则
const CHECK_RULE = ajax().post('dynamicform/defaultFormRuleHandler/:agendaGroupType/checkRule')
// 获取uc字典
const GET_UC_DIC = ajax().post('/ucenterapi/internal/dict/getDictListByConToPost')
// 部署指定版本表单规则（根据formInstanceId）
const DEPLOY_RULE_VERSION = ajax().put('dynamicform/:formInstanceId/rule/deployJarByFormInstanceId')
// 导出集团字典值释意
const EXPORT_UC_MAP = ajax()
  .setResponseType('blob')
  .post('assp-portal-eureka/assp/subsidiesFormRule/v1/exportDictListByCon')
export function getRuleDataByProjectId(params) {
  return new Promise((resolve, reject) => {
    componentRequest(ASSP_GET_RULE_DATA, params).then((res) => {
      if (res.status) {
        resolve(res.data)
      } else {
        reject(res)
      }
    })
  })
}
export function getRuleData(params, type = 'rule') {
  let URL, _params
  if (type === 'rule') {
    URL = GET_RULE_DATA
    _params = params
  } else {
    URL = ASSP_GET_RULE_DATA
    _params = params
  }
  return new Promise((resolve, reject) => {
    componentRequest(URL, _params).then((res) => {
      if (res.status) {
        resolve(res.data)
      } else {
        reject(res)
      }
    })
  })
}
export function deletedRuleData(params, type) {
  let URL, _params
  if (type === 'rule') {
    URL = DELETED_RULE_DATA
    _params = params
  } else {
    URL = ASSP_DELETED_RULE_DATA
    _params = [params.id]
  }
  return new Promise((resolve, reject) => {
    componentRequest(URL, _params).then((res) => {
      if (res.status) {
        resolve(res.data)
      } else {
        reject(res)
      }
    })
  })
}
export function modifyRuleData(params, type) {
  let URL, _params
  if (type === 'rule') {
    URL = MODIFY_RULE_DATA
    _params = params
  } else {
    URL = ASSP_MODIFY_RULE_DATA
    _params = params
  }
  return new Promise((resolve, reject) => {
    componentRequest(URL, _params).then((res) => {
      if (res.status) {
        resolve(res.data)
      } else {
        reject(res)
      }
    })
  })
}
export function addRuleData(params, type) {
  let URL, _params
  if (type === 'rule') {
    URL = ADD_RULE_DATA
    _params = params
  } else {
    URL = ASSP_ADD_RULE_DATA
    _params = params
  }
  return new Promise((resolve, reject) => {
    componentRequest(URL, _params).then((res) => {
      if (res.status) {
        resolve(res.data)
      } else {
        reject(res)
      }
    })
  })
}
export function importRuleData(params, type) {
  let URL, _params
  if (type === 'rule') {
    URL = IMPORT_RULE_DATA
    _params = params
  } else {
    URL = ASSP_IMPORT_RULE_DATA
    _params = params
  }
  return new Promise((resolve, reject) => {
    componentRequest(URL, _params).then((res) => {
      if (res.status) {
        resolve(res.data)
      } else {
        reject(res)
      }
    })
  })
}
export function exportRuleData(params, type) {
  let URL, _params
  if (type === 'rule') {
    URL = EXPORT_RULE_DATA
    _params = params
  } else {
    URL = ASSP_EXPORT_RULE_DATA
    _params = params
  }
  return new Promise((resolve, reject) => {
    componentRequest(URL, _params).then((res) => {
      if (res) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
export function batchdelRuleData(params, type) {
  let URL, _params
  if (type === 'rule') {
    URL = BATCHDEL_RULE_DATA
    _params = params
  } else {
    URL = ASSP_BATCHDEL_RULE_DATA
    _params = {
      id: params.id,
    }
  }
  return new Promise((resolve, reject) => {
    componentRequest(URL, _params).then((res) => {
      if (res) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
// 获取uc字典
export function getDicfromUc(params) {
  return new Promise((resolve) => {
    componentRequest(GET_UC_DIC, params).then((res) => {
      resolve(res.data)
    })
  })
}
// 表单
export default {
  // 获取规则数据
  getRuleData(params) {
    return new Promise((resolve, reject) => {
      request(GET_RULE_DATA, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  // 添加单个规则数据
  addRuleData(params) {
    return new Promise((resolve, reject) => {
      request(ADD_RULE_DATA, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  // 修改规则数据
  modifyRuleData(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_RULE_DATA, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  // 删除规则数据
  deletedRuleData(params) {
    return new Promise((resolve, reject) => {
      request(DELETED_RULE_DATA, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  // 部署规则
  deployRuleData(params) {
    return new Promise((resolve, reject) => {
      request(DEPLOY_RULE_DATA, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  // 部署指定版本表单规则
  deployRuleVersion(params) {
    return new Promise((resolve, reject) => {
      request(DEPLOY_RULE_VERSION, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  // 根据formKey和version获取表单关联的所有规则数据
  getRuleDataByForm(params) {
    return new Promise((resolve, reject) => {
      request(GET_RULE_DATA_BY_FORM, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  // 根据formKey和version获取表单关联的所有规则数据
  checkRule(type, data) {
    return new Promise((resolve, reject) => {
      request(CHECK_RULE, {
        agendaGroupType: type.toLocaleUpperCase(),
        ...data,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}
export function exportUcMap(params) {
  return new Promise((resolve, reject) => {
    componentRequest(EXPORT_UC_MAP, params).then((res) => {
      if (res) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
