import Ajax from '@/request/convertors/ajax-config'
import { request } from '@/request/index'
const ajax = config => new Ajax(config)

const UC_DICT = ajax().post('ucenterapi/internal/dict/getDictListByConToPost')
const GET_BRAND_AND_CATEGORY = ajax().get(
  '/ucenterapi/internal/dict/getDictHierarchyTreeListByBrandAndCategory'
)
const GET_LINE_TREE_LIST = ajax().get(
  '/ucenterapi/internal/line/getLineTreeList'
)
const GET_USER_BELONG_CLASSIFY = ajax().get(
  '/assp-portal-eureka/assp/ucenterController/v1/getUserBelongClassify'
)
const GET_OPPEIN_USERS = ajax().get(
  '/ucenterapi/uc/internal/user/getUserInfoPageListByCon'
)
const GET_AGENT_USERS = ajax().get(
  '/ucenterapi/internal/line/getLineTreeListByOrgBelongMarketClassify'
)
const GET_MARKETS = ajax().post(
  '/ucenterapi/internal/org/getOrgPageListByConToPost'
)
const GET_USER_PAGE_LIST_BY_POST = ajax().post(
  'ucenterapi/internal/user/getUserPageListByConToPost'
)
const GET_SHOP_PAGE_LIST_BY_POST = ajax().post(
  'ucenterapi/internal/shop/getShopPageListByConToPost'
)
const GET_OSS_TOKEN = ajax().get('attachment/attachment/ossToken')
const GET_GLOBAL_ID = ajax().get('unified-numbering/global/id')
const GET_MARKET_MANAGE_AREA_PAGE_LIST_BY_CON = ajax().post(
  '/ucenter/api/user/marketManageArea/getMarketManageAreaPageListByCon.json'
)
export default {
  // 获取uc的品牌品类
  getDictHierarchyTreeListByBrandAndCategory(params) {
    return new Promise(resolve => {
      request(GET_BRAND_AND_CATEGORY, params).then(res => {
        resolve(res.data)
      })
    })
  },
  // 获取线别树
  getLineTreeList(params) {
    return new Promise(resolve => {
      request(GET_LINE_TREE_LIST, params).then(res => {
        resolve(res.data)
      })
    })
  },
  // 获取当前用户的所属事业线
  getUserBelongClassify(params) {
    return new Promise(resolve => {
      request(GET_USER_BELONG_CLASSIFY, params).then(res => {
        resolve(res.data)
      })
    })
  },
  // 获取UC字典
  getUcDics(codes) {
    return new Promise(resolve => {
      request(UC_DICT, {
        dictTypeList: codes,
      }).then(res => {
        resolve(res.data)
      })
    })
  },
  // 获取集团用户
  getUserInfoPageListByCon(params) {
    return new Promise(resolve => {
      request(GET_OPPEIN_USERS, params).then(res => {
        resolve(res.data)
      })
    })
  },
  // 根据事业线获取线别
  getMarketAllLineConfigureListByCon(params) {
    return new Promise(resolve => {
      request(GET_AGENT_USERS, params).then(res => {
        resolve(res.data)
      })
    })
  },
  // 获取商场列表
  getMarketPageListByCon(params) {
    return new Promise(resolve => {
      request(GET_MARKETS, params).then(res => {
        resolve(res.data)
      })
    })
  },
  // 获取商场列表
  getUserPageListByConToPost(params) {
    return new Promise(resolve => {
      request(GET_USER_PAGE_LIST_BY_POST, params).then(res => {
        resolve(res.data)
      })
    })
  },
  // 获取门店列表
  getShopPageListByConToPost(params) {
    return new Promise(resolve => {
      request(GET_SHOP_PAGE_LIST_BY_POST, params).then(res => {
        resolve(res)
      })
    })
  },
  // osstoken
  getOssToken(params) {
    return new Promise(resolve => {
      request(GET_OSS_TOKEN, params).then(res => {
        resolve(res)
      })
    })
  },
  // GET_GLOBAL_ID
  getGlobalId(params) {
    return new Promise(resolve => {
      request(GET_GLOBAL_ID, params).then(res => {
        resolve(res)
      })
    })
  },
  // 获取经营区域列表
  getMarketManageAreaPageListByCon(params) {
    return new Promise(resolve => {
      request(GET_MARKET_MANAGE_AREA_PAGE_LIST_BY_CON, params).then(res => {
        resolve(res)
      })
    })
  },
}
