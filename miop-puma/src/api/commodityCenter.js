import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

// 创建属性定义
const CREATE_DEFINITION = ajax().post('/bsplatform/productAttributeDefinition/create')
// 属性定义删除
const DELETE_DEFINITION = ajax().delete('/bsplatform/productAttributeDefinition/:id/delete')
// 更新属性定义
const MODIFY_DEFINITION = ajax().put('/bsplatform/productAttributeDefinition/modify')
// 属性定义详情
const GET_DEFINITION = ajax().get('/bsplatform/productAttributeDefinition/:id/get')
// 分页查询属性定义列表
const GET_DEFINITION_LIST = ajax().post('/bsplatform/productAttributeDefinition/pageCriteriaQuery')
//清理产品属性关联
const CLEAR_CACHE = ajax().get('/bsplatform/productAttributeDefinition/clearCache')
//获取属性定义可选项（现在专门用于一级目录下拉）
const ATTRIBUTE_DATA_LIST = ajax().post('/bsplatform/attributeDefinition/getAttributeDataList')

// 创建产品属性关联
const CREATE_RELA = ajax().post('/bsplatform/attributeRela/create')
// 产品属性关联删除
const DELETE_RELA = ajax().delete('/bsplatform/attributeRela/:id/delete')
// 更新产品属性关联
const MODIFY_RELA = ajax().put('/bsplatform/attributeRela/modify')
// 产品属性关联详情
const GET_RELA = ajax().get('/bsplatform/attributeRela/:id/get')
// 分页查询产品属性关联列表
const GET_RELA_LIST = ajax().post('/bsplatform/attributeRela/pageCriteriaQuery')

// 查询报价集团价格版本列表
const GET_GROUP_PRICE_VERSION_LIST = ajax().post('/bsplatform/priceVersion/listQuotationGroupPriceVersion')

// 分页查询标签对象列表
const GET_CATEGORY_LIST = ajax().post('/commoditycenter/productCategory/listCriteriaQuery')

// 获取所有产品分类 作为下拉选择
const GET_CATEGORY_SELECT_LIST = ajax().get('/bsplatform/product/categorySelectList')

// 获取所有事业线
const GET_MARKET_CLASSIFY_LIST = ajax().get('/bsplatform/external/marketClassify/listAll')

// 获取所有下拉选项
const SYSTEM_DATA = ajax().get('/bsplatform/product/systemData')

// 适用业务对象类型列表
const GET_UNIQUE_TYPE_LIST = ajax().get('/bsplatform/tag/businessType/list')

/** 新字典模块 */
//新增字典
const CREATE_DICT = ajax().post('/commoditycenter/productDict/create')
//删除字典
const DELETE_DICT = ajax().delete('/commoditycenter/productDict/deleteByIds')
//更新字典
const UPDATE_DICT = ajax().put('/commoditycenter/productDict/modify')
//获取所有字典
const LIST_DICT = ajax().get('/commoditycenter/productDict/:id/listByParentId')

/** 目录模块 */
// 获取 产商品中心数据权限 目录ID 作为父目录
const GET_AUTHORITY_CATALOG_ID = ajax().get('/bsplatform/catalog/authorityCatalogId')
// 根据目录ID获取目录树
const GET_CATALOG_LIST = ajax().get('/bsplatform/catalog/listByTreeByParentId')
// 根据条件获取目录列表
const LIST_CATALOG_BY_CONDITION = ajax().post('/commoditycenter/catalog/pageCriteriaQuery')
// 目录详情
const GET_CATALOG = ajax().get('/bsplatform/catalog/:id/detail')
// 保存目录
const CREATE_CATALOG = ajax().post('/bsplatform/catalog/create')
// 更新目录
const UPDATE_CATALOG = ajax().post('/bsplatform/catalog/modify')
// 产品属性关联删除
const FIND_MAX_SORT = ajax().get('/commoditycenter/catalog/:parentId/findMaxSortByParentId')
// 目录删除
const DELETE_CATALOG = ajax().delete('/bsplatform/catalog/:id/delete')



export default {
  //清除属性定义缓存
  clearCache() {
    return new Promise((resolve, reject) => {
      request(CLEAR_CACHE, null).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //创建属性定义列表
  createDefinition(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_DEFINITION, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //删除定义
  deleteDefinition(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_DEFINITION, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //更新定义
  modifyDefinition(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_DEFINITION, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //获取定义详情
  getDefinitionDetail(id) {
    return new Promise((resolve, reject) => {
      request(GET_DEFINITION, {
        id: id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //获取属性定义列表
  getDefinitionList(params) {
    return new Promise((resolve, reject) => {
      request(GET_DEFINITION_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },

  getUniqueKeyTypeList(params) {
    return new Promise((resolve, reject) => {
      request(GET_UNIQUE_TYPE_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },

  //创建产品分类属性关联列表
  createRela(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_RELA, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //删除产品分类属性关联
  deleteRela(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_RELA, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //更新产品分类属性关联
  modifyRela(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_RELA, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //获取产品分类属性关联详情
  getRelaDetail(id) {
    return new Promise((resolve, reject) => {
      request(GET_RELA, {
        id: id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //获取产品分类属性关联列表
  getRelaList(params) {
    return new Promise((resolve, reject) => {
      request(GET_RELA_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },

  getGroupPriceVersionList(params) {
    return new Promise((resolve, reject) => {
      request(GET_GROUP_PRICE_VERSION_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },

  getCategoryList(params) {
    return new Promise((resolve, reject) => {
      request(GET_CATEGORY_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },

  getMarketClassifyList() {
    return new Promise((resolve, reject) => {
      request(GET_MARKET_CLASSIFY_LIST).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },

  systemData() {
    return new Promise((resolve, reject) => {
      request(SYSTEM_DATA).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },

  getCategorySelectList(params) {
    return new Promise((resolve, reject) => {
      request(GET_CATEGORY_SELECT_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },

  /**新字典模块 */
  //创建字典
  createDict(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_DICT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //删除产品分类属性关联
  deleteDictByIds(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_DICT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //更新产品分类属性关联
  modifyDict(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_DICT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //获取产品分类属性关联详情
  listByParentId(params) {
    return new Promise((resolve, reject) => {
      request(LIST_DICT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },

  /** 目录模块 */
  // 获取 产商品中心数据权限 目录ID 作为父目录
  getAuthorityCatalogId() {
    return new Promise((resolve, reject) => {
      request(GET_AUTHORITY_CATALOG_ID).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  // 根据目录ID获取目录树
  listCatalogByParentId(params) {
    return new Promise((resolve, reject) => {
      request(GET_CATALOG_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  // 根据条件获取目录
  listCatalogByTreeByCondition(condition) {
    return new Promise((resolve, reject) => {
      request(LIST_CATALOG_BY_CONDITION, condition).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //获取目录详情
  getCatalog(id) {
    return new Promise((resolve, reject) => {
      request(GET_CATALOG, {
        id: id,
      }).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //创建目录
  createCatalog(catalog) {
    return new Promise((resolve, reject) => {
      request(CREATE_CATALOG, catalog).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //更新目录
  updateCatalog(catalog) {
    return new Promise((resolve, reject) => {
      request(UPDATE_CATALOG, catalog).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //查询当前父目录下最大的排序
  findMaxSortByParentId(params) {
    return new Promise((resolve, reject) => {
      request(FIND_MAX_SORT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //删除目录
  deleteCatalog(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_CATALOG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  //获取属性定义选项
  getAttributeDataList(condition) {
    return new Promise((resolve, reject) => {
      request(ATTRIBUTE_DATA_LIST, condition).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}
