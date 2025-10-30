import { getGetProductChannelList } from '@src/request/ucenterapi/ucenterapi/uc/internal/dict/getProductChannelList/get'
import { getUnifySelectAttrValue } from '@src/utils/getUnifySelectData'

// 定义统一选择的商品属性接口
interface UnifySelectAttribute {
  attributeCode: string
  attributeValues: string[]
}

// 定义统一选择的商品基础信息接口
interface UnifySelectBaseInfo {
  productId: string
  applicableBrandCategorys: Array<{
    brand: string
    category: string
  }>
  businessTypeId: string
  creatorId: string
  deleted: string
  isOut: string
  orgId: string
  orgType: string
  originalId: string
  pid: string
  standardPrice: string
  productAttribute: string
  applicableProductChannels: string[]
  productionCycle: string
  productionMode: string
}

// 定义统一选择的商品参数配置接口
interface ParamConfig {
  isNonStand?: number
  editRemark?: string
  [key: string]: any
}

// 定义统一选择的商品接口
interface UnifySelectInventory {
  commodityParam: any
  baseInfo: UnifySelectBaseInfo
  commodityName: string
  commodityId: string
  no: string
  quantity: string | number
  attributes?: UnifySelectAttribute[]
  editableAttributeValue?: UnifySelectAttribute[]
  items?: any[]
  lineNo?: string
  paramConfig?: ParamConfig
}

// 定义软装清单数据接口
// 添加新的接口定义
interface ProductionIdItem {
  commodityName?: string
  commodityId?: string
  specification?: string
  quantity: number | string
  no?: string
  faucetModel?: string
  installationMode?: string
  packageType?: string
  paramConfig?: ParamConfig
  attributes: UnifySelectAttribute[]
  [key: string]: any
}

// 修改 SoftOutfitListItem 接口，添加索引签名
interface SoftOutfitListItem {
  commodityParam: any
  productDetailId: string
  name: string
  id: string
  commodityId: string
  no: string
  quantity: string | number
  brand: string
  businessTypeId: string
  category: string
  creatorId: string
  deleted: string
  isOut: string
  orgId: string
  orgType: string
  originalId: string
  pid: string
  price: string | number
  productAttribute: string
  productChannel: string
  productionCycle: string
  lineNo: string
  productionIds: ProductionIdItem[]
  creator: string
  createDt: number
  lastUpdator: string
  lastUpdateDt: number
  productionMode: string
  extraFields: string
  standard?: number
  remark: string
  packageId: string
  isPackage: number
  productId: string
  isNonStand?: number
  isSelectFaucet?: boolean
  model?: string
  classify1?: string
  specification?: string
  packageType?: string
  salesCode?: string
  isCombo?: number
  faucetModel?: string
  [key: string]: any
}

function standardGetSoftOutfitListData(unifySelectInventory: UnifySelectInventory[], userInfo: { userName: string }): SoftOutfitListItem[] {
  return unifySelectInventory.map((item) => {
    const list: SoftOutfitListItem = {
      packageType: item.paramConfig?.packageType || getUnifySelectAttrValue(item, 'packageType') || '',
      commodityParam: item.commodityParam,
      productDetailId: item.baseInfo.productId,
      name: item.commodityName || '',
      id: item.commodityId || '',
      commodityId: item.commodityId || '',
      no: item.no || '',
      quantity: item.quantity || '',
      brand: item.baseInfo.applicableBrandCategorys.length > 0 ? item.baseInfo.applicableBrandCategorys[0]['brand'] : 'brand_oppein',
      businessTypeId: item.baseInfo.businessTypeId || '',
      category: item.baseInfo.applicableBrandCategorys.length > 0 ? item.baseInfo.applicableBrandCategorys[0]['category'] : 'category_qiangshi',
      creatorId: item.baseInfo.creatorId || '',
      deleted: item.baseInfo.deleted || '',
      isOut: item.baseInfo.isOut || '0',
      orgId: item.baseInfo.orgId,
      orgType: item.baseInfo.orgType,
      originalId: item.baseInfo.originalId,
      pid: item.baseInfo.pid || '',
      price: item.baseInfo.standardPrice || '',
      productAttribute: item.baseInfo.productAttribute || '',
      productChannel: item.baseInfo.applicableProductChannels.join(','),
      productionCycle: item.baseInfo.productionCycle || '',
      lineNo: item.lineNo || '',
      productionIds: item.items || [],
      creator: userInfo.userName,
      createDt: new Date().getTime(),
      lastUpdator: userInfo.userName,
      lastUpdateDt: new Date().getTime(),
      productionMode: item.baseInfo.productionMode,
      extraFields: JSON.stringify(item.paramConfig),
      standard: item.paramConfig ? item.paramConfig.isNonStand : undefined,
      remark: item.paramConfig ? item.paramConfig.editRemark || '' : '',
      packageId: item.items ? item.commodityId : '',
      isPackage: item.items ? 1 : 0,
      productId: item.commodityId || ''
    }
    item.attributes &&
      item.attributes.forEach((items) => {
        list[items.attributeCode] = items.attributeValues && items.attributeValues.length > 0 ? items.attributeValues[0] : ''
      })
    item.editableAttributeValue &&
      item.editableAttributeValue.forEach((eitem) => {
        list[eitem.attributeCode] = eitem.attributeValues && eitem.attributeValues.length > 0 ? eitem.attributeValues[0] : ''
      })
    if (list.productionIds.length > 0) {
      list.productionIds.forEach((litem) => {
        litem.attributes.forEach((litems) => {
          litem[litems.attributeCode] = litems.attributeValues && litems.attributeValues.length > 0 ? litems.attributeValues[0] : ''
        })
      })
    }
    if (item.paramConfig) list.extraFields = JSON.stringify(item.paramConfig)
    return list
  })
}

interface SaveListItem {
  commodityParam: any
  name: string
  productDetailId: string
  productId: string
  specification: string
  quantity: number
  remark: string
  unionCode: string
  faucetModel: string
  installationMode: string
  isNonStand: number
  isSelectFaucet?: boolean
  model?: string
  classify1?: string
  packagetype: string
  price: number
  salesCode: string
  isPackage: number
  standard: number
  lineNo: string
  packageId: string
  packageSize: string | number
  extraFields: string
  productionMode: string
  EXfaucetModel?: string
}

interface TransformedInventoryItem {
  commodityParam: any
  productId: string
  name: string
  code: string
  quantity: number
  detailType: string
  source: string
  secondaryType: string
  remark: string
  price: number
  settlePrice: string
  specification: string
  standard: number
  faucetModel: string
  unionCode: string
  salesCode: string
  lineNo: string
  isPackage: number
  packageId: string
  packageSize: string | number
  productionMode: string
  extraFields: string
}
function getFirstFloorSaveData(cur: SoftOutfitListItem) {
  return {
    commodityParam: cur.commodityParam,
    name: cur.name,
    productDetailId: cur.productDetailId,
    // 单品配置信息
    faucetModel: cur.faucetModel || '',
    packagetype: cur.packageType || '',
    installationMode: cur.installationMode || '',
    isNonStand: cur.isNonStand || 0,
    isSelectFaucet: cur.isSelectFaucet,
    model: cur.model,
    classify1: cur.classify1,
    // 其他信息
    productId: cur.id || '',
    price: +cur.price || 0,
    specification: cur.specification || '',
    quantity: +cur.quantity,
    remark: cur.remark,
    unionCode: cur.no || '',
    salesCode: cur.salesCode || '',
    isPackage: cur.isPackage || 0,
    EXfaucetModel: cur.faucetModel || '',
    standard: cur.isNonStand || 0,
    lineNo: cur.lineNo || '', // 此处加上单品/套餐的lineNo
    packageId: cur.isPackage ? cur.id : '',
    packageSize: cur.isPackage ? cur.quantity : '',
    extraFields: cur.extraFields,
    productionMode: cur.productionMode
  }
}
function standardGetSaveList(softOutfitListData: SoftOutfitListItem[]): [SaveListItem[]] {
  const saveList: SaveListItem[] = []
  softOutfitListData.forEach((cur) => {
    if (cur.lineNo && cur.productionIds.length > 0) {
      // 套餐
      saveList.push(getFirstFloorSaveData(cur))
      cur.productionIds.forEach((item) => {
        saveList.push({
          commodityParam: cur.commodityParam,
          /** 套餐项的商品名 */
          name: item.commodityName || '',
          productDetailId: cur.productDetailId,
          // 套餐里的单品数据
          productId: item.commodityId || '',
          specification: item.specification || '',
          quantity: +item.quantity,
          remark: item.paramConfig ? item.paramConfig.editRemark || '' : '',
          unionCode: item.no || '',
          faucetModel: item.faucetModel || '',
          installationMode: item.installationMode || '',
          isNonStand: cur.isNonStand || 0,
          isSelectFaucet: cur.isSelectFaucet,
          model: cur.model,
          classify1: cur.classify1,
          packagetype: item.packageType || '',
          // 套餐数据
          price: +cur.price || 0,
          salesCode: cur.salesCode || '',
          isPackage: cur.lineNo ? 1 : 0,
          standard: cur.isNonStand || 0,
          // 单品上是套餐的行号
          lineNo: cur.lineNo,
          packageId: cur.id,
          packageSize: cur.quantity,
          extraFields: JSON.stringify(item.paramConfig),
          productionMode: cur.productionMode
        })
      })
    } else {
      saveList.push(getFirstFloorSaveData(cur))
    }
  })
  return [saveList]
}

/**
 * 把统一选择抛出数据转为工厂订单查询时返回的标准品数据
 * 包括套餐主体
 * @param inventory 统一选择数据
 * @param userInfo 用户信息
 * @returns 标准品数据
 */
export function transFormInventory(inventory: UnifySelectInventory[], userInfo: { userName: string }): TransformedInventoryItem[] {
  const softOutfitListData = standardGetSoftOutfitListData(inventory, userInfo)
  const [saveList] = standardGetSaveList(softOutfitListData)
  return saveList.map((item) => {
    return {
      packageType: item.packagetype,
      commodityParam: item.commodityParam,
      productId: item.productId,
      name: item.name,
      code: item.unionCode,
      quantity: item.quantity,
      detailType: '标准品',
      source: '统一选择',
      secondaryType: '',
      remark: item.remark,
      price: item.price,
      settlePrice: '',
      specification: item.specification,
      standard: item.standard,
      faucetModel: item.faucetModel,
      unionCode: item.unionCode,
      salesCode: item.salesCode,
      lineNo: item.lineNo,
      isPackage: item.isPackage,
      packageId: item.packageId,
      packageSize: item.packageSize,
      productionMode: item.productionMode,
      extraFields: item.extraFields
    }
  })
}
/**
 *
 * 获取商品可选产品渠道范围
 * @param param0
 * @param param0.applicableProductChannels 外部通过orderParam.applicableProductChannels传入统一选择的产品渠道
 * @param param0.getProductChannelList 获取所有商品渠道的方法，有默认值，使用默认值需要注册op-utils的initAxios
 * @param param0.baseInfoApplicableProductChannels 商品上自带的产品渠道可选范围，统一选择数据在baseInfo.applicableProductChannel(不一定有)
 * @returns
 */
export async function getStandardProductChannelOptions({
  applicableProductChannels,
  getProductChannelList,
  baseInfoApplicableProductChannels
}: {
  applicableProductChannels: string[]
  getProductChannelList: () => Promise<{ data: { productChannelCode: string }[] }>
  baseInfoApplicableProductChannels?: string[]
}) {
  const innerGetProductChannelList = getProductChannelList || getGetProductChannelList
  const { data: allOptions } = await innerGetProductChannelList()
  const filterOptions = Array.isArray(applicableProductChannels)
    ? allOptions.filter(({ productChannelCode }) => applicableProductChannels.includes(productChannelCode))
    : allOptions
  if (baseInfoApplicableProductChannels) {
    return filterOptions.filter(({ productChannelCode }) => baseInfoApplicableProductChannels.includes(productChannelCode))
  } else {
    return []
  }
}
