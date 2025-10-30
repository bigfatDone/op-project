import Ajax from '../services/convertors/ajax-config'
import { request } from '../index'
const ajax = (config) => new Ajax(config)

const GET_UC_REGION_BY_ID = ajax().get('/ucenterapi/anonymous/internal/region/getRegionByIdToAnonymous') // 根据行政区划Id获取行政区划信息
const GET_REGION_LIST_BY_PID = ajax().get('/ucenterapi/anonymous/internal/region/getRegionListByPidToAnonymous') // 根据 行政区划Pid 获取行政区划信息列表
const GET_REGION_COUNTRY_LIST_BY_PID = ajax().get('/ucenterapi/internal/region/getRegionCountryListByPid') // 根据 获取国家信息列表

const GET_MARKET_SEARCH = ajax().post('/ucenterapi/uc/internal/market/listMarketBaseInfoByCon') // 获取商场
const GET_MARKET_LIST_BY_CON = ajax().post('/ucenterapi/internal/org/getOrgPageListByConToPost') // 获取商场

const GET_USER_PAGE_LIST_BY_CON_TO_POST = ajax().post('/ucenterapi/internal/user/getUserPageListByConToPost')
const GET_USER_BY_CON_POST = ajax().post('ucenterapi/internal/account/selectAccountListByIdList') // 可以查询离职人员

const GET_ORGANIZATIONAL_STRUCTURE_LIST = ajax().post('/ucenterapi/internal/org/getOrganizationalStructureList')
const GET_UC_ORGANIZATION_TREE = ajax().get('ucenterapi/internal/department/selectDepartmentList') // 获取uc部门组织架构树
const GET_POSITION_PAGE_LIST_BY_CON_TO_POST = ajax().post('/ucenterapi/internal/position/getPositionPageListByConToPost') // 岗位列表'
const GET_DEPARTMENT_PAGE_LIST_BY_CON_TO_POST = ajax().get('/ucenterapi/uc/internal/department/getDepartmentInfoPageListByCon') // 部门列表'
const GET_DICT_POWER_PLATFORM_LIST_TO_USER = ajax().get('/ucenter/api/ucenter/dictConfigure/getDictPowerPlatformListToUser.json') // 平台字典列表'
const GET_ROLE_PAGE_LIST_BY_CON_TO_POST = ajax().post('/ucenterapi/internal/role/getRolePageListByConToPost') // 角色列表'
const GET_BRAND_CATEGORY = ajax().get('/ucenter/api/ucenter/brandCategory/getAllBrandOrCategoryListToTree.json') //品牌品类树

const GET_SHOP_PAGE_LIST = ajax().post('/ucenterapi/internal/shop/getShopPageListByConToPost') //获取商场实体门店列表
const GET_SHOP_VIRTUAL_LIST = ajax().post('/ucenterapi/internal/shop/getFictitiousShopPageListByConToPost') //获取商场虚拟门店列表
const GET_DIC_BY_TYPE = ajax().post('/ucenter/api/ucenter/dict/getDictMapByTypeList') //根据 字典类型列表 获取字典信息哈希
const GET_TREE_DIC_BY_CODE = ajax().get('/mtdsbase/internal/cache/getUCDictCOTreeListByRegexpLeftCode')
const GET_CHANNEL_LIST = ajax().get('/ucenter/api/ucenter/dictConfigure/getDictChannelHierarchyConfigureTreeList.json') //获取全招商渠道

const GET_ORG_RIGHT_LIST = ajax().post('ucenterapi/internal/org/selectOrgRightPageListByCon')
const GET_MARKET_LINE_LIST = ajax().get('ucenterapi/internal/line/selectLineTreeListByOrgBelongMarketClassify')
const GET_MARKET_LINE_TREE = ajax().get('ucenterapi/internal/line/selectLineTreeList')

// // 根据 行政区划Pid 获取行政区划信息列表
export function getRegionListByPid(params) {
  return new Promise((resolve, reject) => {
    request(GET_REGION_LIST_BY_PID, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
// 根据行政区划Id获取行政区划信息
export function getUCRegionById(params) {
  return new Promise((resolve, reject) => {
    request(GET_UC_REGION_BY_ID, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
// 根据 获取国家信息列表
export function getRegionCountryListByPid(params) {
  return new Promise((resolve, reject) => {
    request(GET_REGION_COUNTRY_LIST_BY_PID, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}

// 获取商场
export const getMarketSearch = (params) => {
  return new Promise((resolve, reject) => {
    request(GET_MARKET_SEARCH, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
// 获取商场,可批量搜索
export const getMarketListData = (params) => {
  return new Promise((resolve, reject) => {
    request(GET_MARKET_LIST_BY_CON, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
// 获取人员分页列表
export const getUserPageListByConToPost = (params) => {
  return request(GET_USER_PAGE_LIST_BY_CON_TO_POST, params)
}
export const getUserByConPost = (params) => {
  return request(GET_USER_BY_CON_POST, params)
}

// 获取组织架构
const CACHE_ORG_DATA = {}
export const getUcOrganizationTree = async (params) => {
  if (params && params.orgType && CACHE_ORG_DATA[params.orgType]) {
    return CACHE_ORG_DATA[params.orgType]
  }
  const _data = await request(GET_UC_ORGANIZATION_TREE, {
    tree: true,
    ...params
  })
  if (params && params.orgType) {
    CACHE_ORG_DATA[params.orgType] = _data
  }

  return _data
}

// 获取部门组织列表
export const getOrganizationalStructureList = (params) => {
  return request(GET_ORGANIZATIONAL_STRUCTURE_LIST, params)
}
// 获取岗位列表
export const getPositionPageListByConToPost = (params) => {
  return request(GET_POSITION_PAGE_LIST_BY_CON_TO_POST, params)
}
// 获取部门列表
export const getDepartmentPageListByConToPost = (params) => {
  return request(GET_DEPARTMENT_PAGE_LIST_BY_CON_TO_POST, params)
}
// 获取平台字典列表
export const getDictPowerPlatformListToUser = (params) => {
  return request(GET_DICT_POWER_PLATFORM_LIST_TO_USER, params)
}
// 获取平台字典列表
export const getRolePageListByConToPost = (params) => {
  return request(GET_ROLE_PAGE_LIST_BY_CON_TO_POST, params)
}

// 获取商场
export const getBrandCategoryList = (params) => {
  return new Promise((resolve, reject) => {
    request(GET_BRAND_CATEGORY, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
//获取商场实体门店列表
export const getShopPageList = (params) => {
  return new Promise((resolve, reject) => {
    request(GET_SHOP_PAGE_LIST, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
//获取商场虚拟门店列表
export const getShopVirtualList = (params) => {
  return new Promise((resolve, reject) => {
    request(GET_SHOP_VIRTUAL_LIST, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
// 查询整个线别树
export const getDitByDitTypes = (params) => {
  return new Promise((resolve, reject) => {
    request(GET_DIC_BY_TYPE, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}

export const getTreeDictByCode = (code) => {
  return new Promise((resolve, reject) => {
    request(GET_TREE_DIC_BY_CODE, {
      code
    }).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}

// 获取全招商渠道
export const getChannelList = (params) => {
  return new Promise((resolve, reject) => {
    request(GET_CHANNEL_LIST, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}

export const getOrgRightList = (params) => {
  return new Promise((resolve, reject) => {
    request(GET_ORG_RIGHT_LIST, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}

export const getMarketLineList = (params) => {
  return new Promise((resolve, reject) => {
    request(GET_MARKET_LINE_LIST, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}

export const getMarketLineTree = (params) => {
  return new Promise((resolve, reject) => {
    request(GET_MARKET_LINE_TREE, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
