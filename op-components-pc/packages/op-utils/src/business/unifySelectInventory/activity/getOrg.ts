import { getGetOrgMarketExtendCompositeDataListByFictitiousShopId } from '@src/request/ucenterapi/internal/business/getOrgMarketExtendCompositeDataListByFictitiousShopId/get'
import { reqGetOrgById } from '@src/request/ucenterapi/internal/org/getOrgById/get'
type ParamType = {
  orderParam: {
    shopId?: string
    orgId?: string
    checkBrand?: string
    checkCategory?: string
  }
  searchOption: {
    brand?: string
    category?: string
  }
}
/**
 * 统一选择中获取this.org
 * @param param0
 * @param getOrgMarketExtendInfo 请求 ucenterapi/internal/business/getOrgMarketExtendCompositeDataListByFictitiousShopId
 * @param getOrgNoById 请求 ucenterapi/internal/org/getOrgById
 * @returns
 */
export async function getUnifySelectInventoryOrg({
  param,
  getOrgMarketExtendInfo,
  getOrgNoById
}: {
  param: ParamType
  getOrgMarketExtendInfo?: typeof getGetOrgMarketExtendCompositeDataListByFictitiousShopId
  getOrgNoById?: typeof reqGetOrgById
}) {
  const shopId = param.orderParam?.shopId
  const orgId = param.orderParam?.orgId
  const innerGetOrgMarketExtendInfo = getOrgMarketExtendInfo || getGetOrgMarketExtendCompositeDataListByFictitiousShopId
  const innerGetOrgNoById = getOrgNoById || reqGetOrgById
  if (shopId) {
    // 根据 虚拟门店Id 获取商场拓展组合信息
    return await innerGetOrgMarketExtendInfo({
      fictitiousShopId: shopId,
      shopBrand: param.orderParam.checkBrand || param.searchOption.brand || '',
      shopCategory: param.orderParam.checkCategory || param.searchOption.category || ''
    })
  } else if (orgId) {
    // 根据 组织Id 获取组织信息
    return await innerGetOrgNoById({ orgId: orgId })
  }
  return undefined
}
