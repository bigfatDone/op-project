export const StoreFormFields = {
  orgId: '',
  orgNo: '',
  orgName: '',
  marketClassify: '',
  manageRightDetailList: [],
  id: '',
  code: '',
  no: '',
  tel: '',
  name: '',
  managementModelType: '',
  positonType: '',
  closed: '',
  dateOfOpening: '',
  dateOfClosing: '',
  type: '',
  region: '',
  address: '',
  remarks: '',
  attachmentList: [],
  location: {
    departmentId: '',
    locationAddress: '',
    lng: '',
    lat: '',
    mapType: '',
  },
  decorateChangeHistoryList: '',
  isCoreStore: 1,
  woodenDoorArea: '',
  cupboardArea: '',
  cupboardUseArea: '',
  cupboardUseMeter: '',
  wardrobeArea: '',
  doorsArea: '',
  bathroomArea: '',
  wallDectArea: '',
  metalDoorsWindowsArea: '',
  bigHomeArea: '',
  homeAccessoryArea: '',
  groundFloorArea: '',
  secondFloorArea: '',
  thirdFloorArea: '',
  totalArea: 0,
  lastDecorateType: '',
  lastDecorateDt: '',
  dueRectificationDt: '',
  dueRectificationAdjustDt: '',
  hasFictitious: 0,
  isGoldHousekeepShop: '',
  agentType: '',
  agentTypeDescription: '',
  shopTypeDescription: '',
  customerNature: '',
  systemIdentity: '',
  displayBrand: '',
  displayCategory: '',
  initialSampleOrderDt: '',
  shopManagerName: '',
  shopManagerTel: '',
  shopContactsName: '',
  shopContactsTel: '',
  shopAfterSalesName: '',
  shopAfterSalesTel: '',
  shopLocation: '',
  shopAttribute: '',
  buildingCityName: '',
  cooperationType: '',
  floorNum: '',
  armoredDoorArea: '',
  woodenDoorNum: '',
  futanbanBalconyArea: '',
  cupboardProductType: '',
  wallDectUseArea: '',
  materialUseArea: '',
  customizedArea: '',
  noCustomizedArea: '',
  doorHeadArea: '',
  enterDoorsUseArea: '',
  sampleRoomArea: '',
  auxiliaryFunctionArea: '',
  designArea: '',
  cultureArea: '',
  receptionArea: '',
  publicArea: '',
  stairArea: '',
  shopDecorateRecordList: '',
  shopSampleDetailList: '',
  brandType: '',
  marketRank: '',
  belongClassifyId: '',
  belongClassifyName: '',
  belongDepartmentId: '',
  belongDepartmentName: '',
  belongClassifySalesId: '',
  belongClassifySalesName: '',
  belongSalesDepartmentId: '',
  belongSalesDepartmentName: '',
  profitMarketingCenterName: '',
  profitMarketingCenterId: '',
  profitDepartmentName: '',
  profitDepartmentId: '',
  // 装企名称
  intallCompanyName: '',
  k3CustomerChannel: '',
}

export const DecorateAreaContent = {
  cupboardArea: '', //橱柜面积
  wardrobeArea: '', //集成家居面积
  armoredDoorArea: '', //装甲门面积
  doorsArea: '', //木门面积
  woodenDoorNum: '', //木门数量
  metalDoorsWindowsArea: '', //金属门窗面积
  futanbanBalconyArea: '', //氟碳板阳台面积
  bathroomArea: '', //卫浴面积
  cupboardProductType: '', //电器百货产品类别
  cupboardUseMeter: '', //电器百货专区米数
  cupboardUseArea: '', //电器百货专区面积
  wallDectUseArea: '', //家配/软装专区面积
  materialUseArea: '', //优材专区面积
  customizedArea: '', //定制区面积
  noCustomizedArea: '', //非定制区面积
  doorHeadArea: '', //门头面积
  enterDoorsUseArea: '', //入户门专区面积
  sampleRoomArea: '', //工法样板间面积
  auxiliaryFunctionArea: '', //辅助功能区面积
  designArea: '', //设计/洽谈区面积
  cultureArea: '', //文化区面积
  receptionArea: '', //会销/前台区面积
  publicArea: '', //公共面积
  stairArea: '', //联通楼梯面积
  wallDectArea: '', //软装面积
  bigHomeArea: '', //大大家居面积
  homeAccessoryArea: '', //家配面积
  groundFloorArea: '', //一楼面积
  secondFloorArea: '', //二楼总面积
  thirdFloorArea: '', //三楼及以上总面积
  totalArea: '', //总面积
  agentType: '', //代理商类型
  customerNature: '', //客户性质
  systemIdentity: '', //体系内外标识
  displayBrand: '', //展示品牌
  displayCategory: '', //展示品类
  initialSampleOrderDt: '', //店面首次建店下样日期
  shopManagerName: '', //店面负责人姓名
  shopManagerTel: '', //店面负责人电话
  shopContactsName: '', //店面对接人姓名
  shopContactsTel: '', //店面对接人电话
  shopAfterSalesName: '', //店面售后负责人姓名
  shopAfterSalesTel: '', //店面售后负责人电话
  shopLocation: '', //店面位置
  shopAttribute: '', //店面属性
  buildingCityName: '', //入驻卖场/建材城名称
  cooperationType: '', //合作类型
  floorNum: '', //楼层总数
}

export const validates = {
  validateTel: {
    pattern: /^1[3-9]\d{9}$/, // 正则表达式检验手机号码
    message: '手机号码格式不正确',
    trigger: 'blur',
  },
  validateArea: {
    pattern: /^(0(\.\d{1,2})?|[1-9]\d{0,4}(\.\d{1,2})?|99999(\.99)?)$/, // 正则表达式限制范围和两位小数
    message: '金额必须在0.01到99999.99之间且只能有两位小数',
    trigger: 'blur',
  },
  validateNumber: {
    pattern: /^(10{5}|[1-9]\d{0,4})$/, // 正则表达式限制范围1-99999
    message: '整数必须在1到99999之间且不能有小数',
    trigger: 'blur',
  },
}

export const templates = {
  // RECTIFY: `${import.meta.env.VITE_APP_BASE_URL}/ucenter/decorateRecord.xlsx`,
  // SAMPLE: `${import.meta.env.VITE_APP_BASE_URL}/ucenter/sample.xlsx`,
  // STORE: `${import.meta.env.VITE_APP_BASE_URL}/ucenter/shop.xlsx`,
}
export const templateLabels = {
  STORE: '门店导入模板',
  RECTIFY: '整改导入模板',
  SAMPLE: '样品导入模板',
}
export const exportLabels = {
  STORE: '门店',
  RECTIFY: '整改',
  SAMPLE: '样品',
}

export const STORE_IMPORT = 'STORE_IMPORT'
export const STORE_SEARCH = 'STORE_SEARCH'
export const STORE_EXPORT = 'STORE_EXPORT'
export const STORE_CLOSE = 'STORE_CLOSE'
export const STORE_RECOVERY = 'STORE_RECOVERY'
export const STORE_VIEW = 'STORE_VIEW'
export const STORE_EDIT = 'STORE_EDIT'
export const STORE_DELETE = 'STORE_DELETE'
export const STORE_IMPORT_SHOP_INFO = 'STORE_IMPORT_SHOP_INFO'
export const STORE_IMPORT_RECTIFICATION = 'STORE_IMPORT_RECTIFICATION'
export const STORE_IMPORT_SAMPLE = 'STORE_IMPORT_SAMPLE'
export const STORE_FLOW_CONFIG_VIEW = 'STORE_FLOW_CONFIG_VIEW'
export const STORE_FLOW_CONFIG_EDIT = 'STORE_FLOW_CONFIG_EDIT'
export const STORE_FORM_SUBMIT = 'STORE_FORM_SUBMIT'
export const STORE_RECTIFICATION_CHECK = 'STORE_RECTIFICATION_CHECK'
export const STORE_RECTIFICATION_EDIT = 'STORE_RECTIFICATION_EDIT'
export const STORE_RECTIFICATION_VIEW = 'STORE_RECTIFICATION_VIEW'
export const STORE_RECTIFICATION_ADD = 'STORE_RECTIFICATION_ADD'
export const STORE_RECTIFICATION_EXPORT = 'STORE_RECTIFICATION_EXPORT'
export const STORE_SAMPLE_EDIT = 'STORE_SAMPLE_EDIT'
export const STORE_SAMPLE_ADD = 'STORE_SAMPLE_ADD'
export const STORE_SAMPLE_EXPORT = 'STORE_SAMPLE_EXPORT'
export const STORE_FORM_CONFIG_EDIT = 'STORE_FORM_CONFIG_EDIT'
export const STORE_FORM_CONFIG_VIEW = 'STORE_FORM_CONFIG_VIEW'

// Interface representing the structure of the given object
export interface MarketData {
  id: string
  departmentId: string
  departmentNo: string
  departmentName: string
  marketManageRightId: string
  marketManageRightCode: string
  brand: string
  brandName: string
  category: string
  categoryName: string
  channelCode: string
  channelName: string
  belongMarketClassify: string
  belongMarketClassifyName: string
  productCategory: string
  productChannel: string
  promotionType: string
  orderSourceType: null | string
  designSourceType: string
  customerType: string
  rockServiceModeType: string
  coefficient: string
  smallClassify: string
  interiorClassify: null | string
  balanceRule: number
  sendOrderStatus: number
  forbiddenStatus: number
  forbiddenStatusUpdateBy: null | string
  forbiddenStatusUpdateByName: null | string
  forbiddenStatusUpdateDate: null | string
  marketManageRightK3Code: string
  marketManageRightK3Name: null | string
  belongClassifyId: string
  belongClassifyName: string
  belongDepartmentId: string
  belongDepartmentName: string
  marketManageAreaId: string
  marketManageAreaCode: string
  marketManageAreaName: string
  marketManageAreaMarketRank: string
  marketManageAreaMarketRankName: null | string
}
