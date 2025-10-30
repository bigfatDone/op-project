import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'

export interface Attributes {
  allowEdit?: boolean
  attributeCode: string
  attributeDisplayValues?: string[]
  attributeId?: string
  attributeName?: string
  attributeValues: string[] | null
  id?: string
  mustEdit?: boolean | null
  /**
   * 一个json
   * {customOptions:['礼包百货']}
   */
  ruleExpression?: string | null
  valuePictures?:
    | null
    | {
        id?: string
        name?: string
        suffix?: string
        size?: number
        ossKey?: string
        fileType?: string
        businessId?: string
      }[]
}
/**
 * getDetailByIds接口返回的标准品数据
 */
export interface ReqGetDetailByIdsResponse {
  pictureList?: {
    /** businessId: "1514726320023937024" */
    businessId: string
    /** fileType: null */
    fileType: null
    /** id: "1801095907152850946" */
    id: string
    /** name: "10c1c5a3f938ca801206ed31f9f54.jpg" */
    name: string
    /** ossKey: "MTDS/DELIVERY/998593444426014720.jpg" */
    ossKey: string
    /** size: 1892380 */
    size: number
    /** suffix: "jpg" */
    suffix: string
  }[]
  attributes: Attributes[]
  combinations: null
  commodity: {
    allowOrder: boolean
    allowSearch: boolean
    applicableApps: []
    applicableBrandCategorys: {
      brand: string
      category: string
      incomplete: boolean
    }[]
    applicableProductChannels: string[]
    batch: string
    categoryId: string
    classificationId: string
    classificationName: string
    combination: boolean
    complexSort: null
    costPrice: null
    createDt: number
    creator: string
    creatorId: string
    deleted: number
    description: null
    effectiveTime: number
    expirationTime: null
    extendPrice: null
    id: string
    lastUpdateDt: number
    lastUpdator: string
    lastUpdatorId: string
    legacyPrice: null
    marketClassify: string
    matchRuleId: null
    name: string
    needUniqueValid: boolean
    no: null
    orgId: string
    orgType: string
    originalId: string
    pointsPrice: null
    pricingMethod: string
    productDataType: string
    productId: string
    productType: null
    productionMode: string
    standardPrice: null
    status: string
    stock: number
  }
  commodityDisplayConfigs: []
  createDt: number
  creator: string
  creatorId: string
  /** 商品id，sku id */
  id: string
  lastUpdateDt: number
  lastUpdator: string
  lastUpdatorId: string
  paramId: string
  product: {
    pictureList?: {
      /** businessId: "1514726320023937024" */
      businessId: string
      /** fileType: null */
      fileType: null
      /** id: "1801095907152850946" */
      id: string
      /** name: "10c1c5a3f938ca801206ed31f9f54.jpg" */
      name: string
      /** ossKey: "MTDS/DELIVERY/998593444426014720.jpg" */
      ossKey: string
      /** size: 1892380 */
      size: number
      /** suffix: "jpg" */
      suffix: string
    }[]
    appCode: string
    applicableBrandCategorys: { brand: string; category: string; incomplete: boolean }[]
    applicableProductChannels: string[]
    attributes: null
    categoryId: string
    classificationId: string
    combination: boolean
    createDt: number
    creator: string
    creatorId: string
    description: null
    effectiveTime: number
    expirationTime: null
    extendPrice: null
    extendRecord: null
    id: string
    lastUpdateDt: number
    lastUpdator: string
    lastUpdatorId: string
    legacyPrice: number
    marketClassify: null
    matchRuleId: null
    name: string
    no: string
    orgId: string
    orgType: string
    originalId: string
    pricingMethod: string
    productDataType: string
    productType: string
    settlementPrice: null
    standardPrice: null
    status: string
    subAppCode: string
  }
  specification: null
}
/**
 * 通过ids查询标准品详情
 * @param params
 * @returns
 */
export async function reqGetDetailByIds(ids: string[]) {
  const {
    data: { data }
  } = await selfAxios.post<OpResponseType<ReqGetDetailByIdsResponse[]>>('/bsplatform/commodity/getDetailByIds', ids)
  return data
}
