import { Attributes, ReqGetDetailByIdsResponse, reqGetDetailByIds } from '@src/request/bsplatform/commodity/getDetailByIds/post'
import { reqProductRelation } from '@src/request/mtdsretail/linkage/productRelation/post'
import { reqSelectOrgMarketManageRightByFictitiousShopId } from '@src/request/ucenterapi/internal/org/selectOrgMarketManageRightByFictitiousShopId/get'
import { getProductDetail } from './getUnifySelectDetailByIds'

/**
 * designapi/design/getMtdsOrderList接口返回的标准品数据
 * 发起检查时需要相同的格式
 */
interface Product {
  /** 自定义参数 */
  extraFields: string
  /** 橱柜标准水龙头型号 */
  faucetModel: string
  /** 水槽安装方式 */
  installationMode: string
  /** 是否套餐 */
  isPackage: number
  /** 行编号，一个标准品拆成多行时 */
  lineNo: string
  /** 套餐id，套餐才有，等于商品id */
  packageId: string
  /** 套餐数量，套餐才有，等于商品数量 */
  packageSize: string
  /** 盆类套餐类型 */
  packagetype: string
  /** 单品标准价格 */
  price: number | null
  /** 商品id */
  productId: string
  /** 商品类型 */
  productionMode: string
  /** 商品数量，套餐时取套餐内商品数量，单品时取商品数量 */
  quantity: number
  /** 规格 */
  specification: string
  /** 是否非标水龙头 */
  standard: string | null
  /** 商品名称，套餐取包含的商品名称 */
  unionCode: string
  id: string
  //以上为发起检查时需要的参数

  // createDt: number
  // creator: string
  // creatorId: string
  // isSmallSample: number
  // lastUpdateDt: number
  // lastUpdator: string
  // lastUpdatorId: string
  // productionOrderId: string
  // remark: null
}

/**
 * 传给标准品选择器的数据，包含已经选择的标准品数据
 */
export interface UnifySelectData {
  /**
   * 不管商品中有没有配置是否拆分，指定这些一级目录一定要拆分
   * 浴室柜（标准品） 淋浴房（标准品）
   *  */
  splitClassify1?: string[]
  /** 不选中caxa自带标准品 */
  unCheckCaxaInventory?: boolean
  /** 展示取消按钮 */
  showCancelButton?: boolean
  /** 是否禁止编辑，和readOnly不同，它具有保存按钮 */
  _noEdit?: boolean
  /** 是否不进行配置项必填校验 */
  _noCheckConfig?: boolean
  /** 不需要检查配送方式相同 */
  _unCheckDeliveryMethodSame?: boolean
  /** 选中项是否隐藏配送方式选择项，默认为false */
  _hiddenDeliveryMethodSelect?: boolean
  /** 添加清单时，当有配送方式选项时，设置的默认值 */
  _deliveryMethodDefault?: string
  _modelParams?: {
    /** 服务号id，有可能是虚拟服务号 */
    serviceId?: string
    /** caxa方案的文件id */
    fileId?: string
    /**
     * 用来过滤需要展示的购物车数据，全满足的放原区域，不满足的放下面折叠区域
     * value为undefined的不参与过滤
     * */
    filterParams?: {
      /** 空间产品名 */
      spaceProductName: null | string
      /** 顺序号 */
      sequence: null | number
      /** 最后更新人id */
      lastUpdatorId?: string
    }
  }
  /**
   * _model:'shopCart'
   * 统一选择的模式，默认为统一选择
   * shopCart为购物车模式(_modelParam中serviceId必传)
   * */
  _model?: 'shopCart'
  /**
   * 统一选择模式提交时是否保存到购物车，默认为falsesave
   * 设计自带标准品每一项要传入
   * commodityParam：{
   *    applicableBrandCategory: `${_productChannel.brand}|${_productChannel.category}`,
   *    applicableProductChannel: _productChannel.productChannelCode,
   * }
   */
  _saveToShopCart?: boolean

  /** 自营品参数 */
  selfOperatedProductParams?: {
    /** 商场id */
    orgId: string
  }
  // tab显示，default 欧派集团；selfOperatedProduct 自营
  pageType?: ('default' | 'selfOperatedProduct')[]
  /** 自营品 */
  selfOperatedProduct?: Pick<SelfOperatedProduct, 'paramConfig' | 'quantity' | 'id'>[]

  // 以下为统一选择原有参数
  /** CUSTOMIZED：定制品 STANDARD：标准品 SIMPLE： 小样品 COUPON：卡券 */
  productType: 'CUSTOMIZED' | 'STANDARD' | 'SIMPLE' | 'COUPON'
  /**
   * 已经选择的标准品
   * 购物车模式只需要传入shopCartId，套餐的话只需要传父级
   */
  inventory: (Pick<Inventory, 'paramConfig' | 'quantity' | 'commodityId'> | ({ shopCartId: string } & Partial<Pick<Inventory, 'paramConfig' | 'quantity'>>))[]
  /** 订单信息，也用于检查 */
  orderParam?: {
    /** 禁止打开商品详情 */
    noOpenDetail?: boolean
    /**
     * 产品渠道，用于限定搜索商品时产品渠道的可选范围，当search中有applicableProductChannels时，默认使用applicableProductChannels中得
     * 有该参数时选择列表才会显示产品渠道下拉框
     * */
    applicableProductChannels?: string[]
    /** 单品是否显示赠品选项 */
    giftSetting?: 1
    /** 订单类型，标准品选择器用于控制是否显示右边选中项的批量修改配送方式 */
    orderCategory?: string
    /** 收货地址行政区域编码，标准品选择器用于控制是否显示右边选中项的批量修改配送方式 */
    receiverRegion?: string
    /** 是否补单 */
    repeatOrder?: number
    /** 是否遗留单 */
    leave?: '1' | '0'
    /** 商场id */
    orgId?: string
    shopId?: string
    /** 促销类型 */
    activityType?: string
    serviceId?: string
    /** 订单id */
    productionId?: string
    brand?: string
    category?: string
    productChannel?: string
  }
  /** 传到查询接口，但不在界面展示 */
  hiddenSearchOptions?: {
    /**
     * 事业线和渠道组合
     * 用以控制数据的最大范围
     * 传给接口时会根据界面上用户选择的事业线和渠道进行合并
     * */
    marketClassifyChannels: {
      /** 事业线 */
      marketClassify: string
      /** 事业线对应的渠道 */
      productChannels: string[]
    }[]
  }
  /** 商品列表的查询条件，传了标准品选择器该条件就不能修改 */
  searchOption: {
    marketClassifies?: string[]
    //品牌
    brand?: string
    //品类
    category?: string
    //产品编码
    no?: string
    //启用状态  ENABLE:启动 DISABLE:禁用
    status?: string
    /** 产品渠道查询条件，传入该参数查询条件不可变更 */
    applicableProductChannels?: string[]
    /** 事业线 */
    marketClassify?: string
    /** 一级目录，不用传 */
    classify1?: string
    // 动态属性的搜索条件
    attributeCon?: {
      // key值
      attributeCode: 'classify1'
      // value值
      attributeValues: string[]
      // EQ为后端精确匹配
      searchType: 'EQ'
    }[]
  }
  // 以下为不常用参数——————————————————————————————————————————————————————
  /** 是否显示空间产品名 */
  showSpaceProductName?: boolean
  /** 统一选择界面只显示单品的页签，single:单品， combo：套餐。  非必传，为空时默认显示单品和套餐两个页签
   */
  showTab?: 'single' | 'combo'
  /** 用于控制是否显示下单/不下单，默认为 true */
  showOrderFlag?: boolean
  /** 商品列表中需要隐藏的列，没有需要隐藏的就不填，有则填入字段名的数组，单个可直接填字段名 */
  hideColumns?: 'standardPrice'[]
  // 是否允许提交已淘汰商品，可选字段
  allowOutdate?: boolean
  /** 配置弹框不可编辑的属性 */
  readOnlyAttributes?: 'packageType'[]
  // 业务方需要返回的动态属性值
  returnAttributes?: ('classify1' | 'classify2' | 'classify3' | 'classify4' | 'classify5' | 'classify6' | 'model' | 'specification')[]
  /** 事业线 */
  // marketClassify?: string | null
}
/**
 * 1、传给标准品选择的标准品数据
 * 2、标准品选择器抛出的数据
 * 页面渲染时使用这份数据
 */
export interface Inventory {
  commodityParam?: Record<string, any>
  //商品ID
  commodityId: string
  //商品数量
  quantity: number
  attributes: Attributes[]
  //参数配置，比如水槽的水龙头型号、安装方式等
  paramConfig?: ParamConfig
  // 行编号，一个标准品拆成多行时，套餐内商品没有
  lineNo?: string
  // 商品数据
  baseInfo: {
    'column-faucetModel'?: string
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
    /** 是否套餐 */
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
    standardPrice: null | number
    status: string
    stock: number
  }
  // 产品编码
  no: string
  // 套餐下的商品
  items?: Inventory[]
  /** 商品图片 */
  pictureList?: {
    /** "id": "1782644535864623105", */
    id: string
    /** "name": "企业微信截图_17135825159749.png", */
    name: string
    /** "suffix": "png", */
    suffix: string
    /** "size": 695608, */
    size: number
    /** "ossKey": "MTDS/DELIVERY/980142090946838528.png", */
    ossKey: string
    /** "fileType": null, */
    fileType: null
    /** "businessId": "1893542310568402944", */
    businessId: string
    // /** "ossProcess": "?x-oss-process=image/resize,m_lfit,w_600,h_400,limit_0/auto-orient,0/quality,Q_100/format,jpg", */
    // ossProcess: string
    // /** "ossPath": "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/MTDS/DELIVERY/980142090946838528.png" */
    // ossPath: string
  }[]
  tagList?: string[]
}
/**
 * 自营品统一选择返回的数据
 */
export type SelfOperatedProduct = ReqGetDetailByIdsResponse & {
  //商品数量
  quantity: number
  //参数配置，比如水槽的水龙头型号、安装方式等
  paramConfig?: ParamConfig
}
/**
 * 标准品动态参数
 */
export interface ParamConfig {
  /** 渠道 */
  productChannel?: string
  /** 是否赠品 1是赠品 */
  gift?: number
  /** 赠品单价 */
  giftUnitPrice?: number
  /** 促销类型名称 */
  activityTypeName?: string
  /** 配送方式 */
  deliveryMethod?: string
  /** 是否非标水龙头 */
  isNonStand?: string
  /** 盆类套餐类型 */
  packageType?: string
  /** 橱柜标准水龙头型号 */
  faucetModel?: string
  /** 水槽安装方式 */
  installationMode?: string
  // 如果是套餐商品，则为各子商品产品分类模板数据
  // 如果是单品，传入单品的产品分类模板数据即可
  details?: {
    /** 成型长	成型长		1200	productLength	Double */
    productLength: string
    /** 成型宽	成型宽		500	productWidth	Double */
    productWidth: string
    /** 成型厚	成型厚		25	productThickness	Double */
    productThickness: string
    // 以下为固定字段，每条都必须有以下字段
    classificationId?: string
    classificationCode?: string
    num?: number
    isStandard?: string
    remark?: string
    code?: string
    commodityId?: string
    commodityName?: string
    productModel?: string
    roomName?: string
    // 以下为每类产品分类模板特有字段
    urgent?: string
    plateType?: string
    edgeType?: string
    edge1Code?: null
    edge2Code?: null
    edge3Code?: null
    edge4Code?: null
    edge1SysCode?: null
    edge2SysCode?: null
    edge3SysCode?: null
    edge4SysCode?: null
    edge1SalesCode?: null
    edge2SalesCode?: null
    edge3SalesCode?: null
    edge4SalesCode?: null
    edge1Thickness?: number
    edge2Thickness?: number
    edge3Thickness?: number
    edge4Thickness?: number
    componentName?: string
    componentClassification?: string
    componentDataType?: string
    cutLength?: null
    cutWidth?: null
    cutThickness?: string
    editRemark?: string
    isProduce?: string
    isCut?: string
    productionAttr?: string
    specificationModel: string
    materialCode?: string
    materialClassification?: string
    topMaterialName?: string
    topSalesCode?: string
    topMaterialCode?: string
    topMaterialClassification?: string
    bottomMaterialName?: string
    bottomSalesCode?: string
    bottomMaterialCode?: string
    bottomMaterialClassification?: string
    pricingCode?: string
    editRemark1?: string
    color?: string
    oldMaterialName?: string
    entrance?: string
    lineNo?: string
  }[]
}
/**
 * 获取标准品选择器标准品自定义属性
 * @param item
 * @param key
 * @returns
 */
export function getUnifySelectAttr(item: { attributes?: Attributes[] }, key: string) {
  const modelAttribute = item.attributes?.find((a) => a.attributeCode === key)
  if (modelAttribute) return modelAttribute
  return undefined
}
/**
 * 获取标准品选择器标准品自定义属性的value
 * @param item
 * @param key
 * @returns
 */
export const getUnifySelectAttrValue = (item: { attributes?: Attributes[] }, key: string) => {
  const modelAttribute = getUnifySelectAttr(item, key)
  if (modelAttribute?.attributeValues) return modelAttribute.attributeValues?.join(',')
  return ''
}
/**
 * 获取单品
 * @param arg
 * @returns
 */
function getUnifySelectInventorySingle(arg: {
  details: ReqGetDetailByIdsResponse[]
  product: { productId: string; lineNo?: string; quantity: number; extraFields: string }
}): Inventory {
  const { details, product } = arg
  const detail = details.find((d) => d.id === product.productId) as ReqGetDetailByIdsResponse
  return {
    ...detail,
    lineNo: product.lineNo,
    quantity: product.quantity,
    commodityId: product.productId,
    paramConfig: JSON.parse(product.extraFields),
    baseInfo: detail.commodity,
    no: detail.product.no
  }
}
/**
 * 通过designapi/design/getMtdsOrderList获取的订单标准品转为产商品选择器要的数据
 * @param products
 * @returns
 */
export async function getUnifySelectInventory(
  products: { packageId: string; isPackage: boolean; productId: string; lineNo?: string; quantity: number; extraFields: string }[]
): Promise<Inventory[]> {
  const ids = products.reduce<string[]>((ids, product) => {
    if (product.isPackage && product.packageId) {
      ids.push(product.packageId)
    }
    ids.push(product.productId)
    return ids
  }, [])
  const details = await getProductDetail(ids)
  return products.reduce<Inventory[]>((p, c) => {
    if (c.isPackage) {
      // 套餐
      const packageDetail = p.find((p) => p.commodityId === c.packageId)
      if (packageDetail) {
        packageDetail.items?.push(getUnifySelectInventorySingle({ details, product: c }))
      } else {
        const detail = details.find((d) => d.id === c.packageId) as ReqGetDetailByIdsResponse
        p.push({
          ...detail,
          lineNo: c.lineNo,
          quantity: c.quantity,
          commodityId: c.packageId,
          paramConfig: JSON.parse(c.extraFields),
          baseInfo: detail.commodity,
          no: detail.product.no,
          items: [getUnifySelectInventorySingle({ details, product: c })]
        })
      }
    } else {
      // 单品
      p.push(getUnifySelectInventorySingle({ details, product: c }))
    }
    return p
  }, [])
}
/**
 * 获取传给标准品选择器的参数
 * 1、自动根据searchOptionsMarketClassify获取查询得事业线范围
 * 2、自动根据searchOptionClassify1获取查询条件中一级目录得限制
 */
export async function getUnifySelectData(arg: {
  unifySelectData: Omit<UnifySelectData, 'marketClassify'>
  /** 获取searchOption中attributeCon中包含classify1一级目录的值 */
  searchOptionClassify1?: {
    /** 当前订单产品类别 */
    productCategory: string
    /** 当前订单是否遗留单 */
    old: number
    brand: string
    category: string
  }
  /** 获取searchOption中的事业线 */
  searchOptionsMarketClassify?: {
    brand: string
    category: string
    /** 虚拟门店ID */
    fictitiousShopId: string
  }
}): Promise<UnifySelectData> {
  const { unifySelectData, searchOptionClassify1 } = arg
  const { brand, category } = unifySelectData.searchOption

  const [marketManageRight, productRelationList] = await Promise.all([
    arg.searchOptionsMarketClassify ? reqSelectOrgMarketManageRightByFictitiousShopId(arg.searchOptionsMarketClassify) : undefined,
    arg.searchOptionClassify1 ? reqProductRelation(arg.searchOptionClassify1) : undefined
  ])
  const ret: UnifySelectData = {
    ...unifySelectData,
    searchOption: {
      ...unifySelectData.searchOption,
      attributeCon: []
    }
  }
  if (marketManageRight) {
    ret.searchOption.marketClassify = marketManageRight.orgBelongMarketClassify
  }
  if (productRelationList) {
    const classify1 = productRelationList?.reduce((p, c) => {
      p ? (p = p + `,${c.classify1}`) : (p = c.classify1)
      return p
    }, '')
    ret.searchOption.attributeCon?.push({
      attributeValues: classify1.split(','),
      // classify1 一级目录
      attributeCode: 'classify1',
      // EQ为后端精确匹配
      searchType: 'EQ'
    })
  }
  return ret
}
/**
 * 从标准品选择器抛出的数据获取检查需要的数据
 * @param inventory
 */
export function getCheckFromUnifySelectInventory(inventory: Inventory[]): Product[] {
  return inventory.reduce<Product[]>((p, i) => {
    let id = 0
    if (i.baseInfo.combination) {
      const { paramConfig } = i
      // 套餐
      i.items?.forEach((it) => {
        const extraFields = Object.assign({}, paramConfig, it.paramConfig)
        p.push({
          extraFields: JSON.stringify(extraFields),
          faucetModel: extraFields.faucetModel || getUnifySelectAttrValue(it, 'faucetModel'),
          installationMode: extraFields.installationMode || getUnifySelectAttrValue(it, 'installationMode'),
          isPackage: 1,
          lineNo: i.lineNo || '',
          packageId: i.commodityId,
          packageSize: `${i.quantity}`,
          packagetype: extraFields.packageType || getUnifySelectAttrValue(i, 'packageType'),
          price: it.baseInfo.standardPrice,
          productId: it.commodityId,
          productionMode: it.baseInfo.productionMode,
          quantity: it.quantity,
          specification: getUnifySelectAttrValue(it, 'specification'),
          standard: extraFields.isNonStand || getUnifySelectAttrValue(it, 'isNonStand'),
          unionCode: it.baseInfo.name,
          id: `${id++}`
        })
      })
    } else {
      // 单品
      p.push({
        extraFields: JSON.stringify(i.paramConfig),
        faucetModel: i.paramConfig?.faucetModel || getUnifySelectAttrValue(i, 'faucetModel'),
        installationMode: i.paramConfig?.installationMode || getUnifySelectAttrValue(i, 'installationMode'),
        isPackage: 0,
        lineNo: i.lineNo || '',
        packageId: '',
        packageSize: ``,
        packagetype: i.paramConfig?.packageType || getUnifySelectAttrValue(i, 'packageType'),
        price: i.baseInfo.standardPrice,
        productId: i.commodityId,
        productionMode: i.baseInfo.productionMode,
        quantity: i.quantity,
        specification: getUnifySelectAttrValue(i, 'specification'),
        standard: i.paramConfig?.isNonStand || getUnifySelectAttrValue(i, 'isNonStand'),
        unionCode: i.baseInfo.name,
        id: `${id++}`
      })
    }
    return p
  }, [])
}
/**
 * 是设计软件自带的标准品
 * @param item
 * @returns
 */
export function isCaxaInventory(item: Inventory) {
  return item.tagList?.includes('设计软件')
}
