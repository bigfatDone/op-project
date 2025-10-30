import AjaxConfig from '../https/convertors/ajax-config'

const ajax = () => new AjaxConfig()

export const GET_USER_PAGE_LIST_BY_CON_TO_POST = ajax().post('/ucenterapi/internal/user/getUserPageListByConToPost').format('json')
// export const SELECT_ACCOUNT_LIST_BY_ID_LIST = ajax().post('/ucenterapi/internal/account/selectAccountListByIdList').format('json')
export const GET_ORGANIZATIONAL_STRUCTURE_LIST = ajax().post('/ucenterapi/internal/org/getOrganizationalStructureList').format('json').setCache({
  methods: ['post'],
})
// 商场分页查询
export const LIST_MARKET_BASE_INFO_BY_CON = ajax().post('/ucenterapi/uc/internal/market/listMarketBaseInfoByCon').format('json')
// 获取当前用户信息
export const GET_USER_INFO = ajax().get('ucenterapi/uc/internal/common/getCurrentUser').format('json').setCache()
// 获取商场实体门店列表
export const GET_SHOP_PAGE_LIST_BY_CON_TO_POST = ajax().post('/ucenterapi/internal/shop/getShopPageListByConToPost').format('json')
// 获取商场线别 - list
export const SELECT_LINE_TREE_LIST_BY_ORG_BELONG_MARKET_CLASSIFY = ajax().get('ucenterapi/internal/line/selectLineTreeListByOrgBelongMarketClassify').format('json')
// 获取商场线别 - tree
export const SELECT_LINE_TREE_LIST = ajax().get('ucenterapi/internal/line/selectLineTreeList').format('json')
// 经营权限分页查询
export const SELECT_ORG_RIGHT_PAGE_LIST_BY_CON = ajax().post('ucenterapi/internal/org/selectOrgRightPageListByCon').format('json')
// 商场列表
export const GET_ORG_PAGE_LIST_BY_CON_TO_POST = ajax().post('ucenterapi/internal/org/getOrgPageListByConToPost').format('json')
// 品牌品类
export const GET_ALL_BRAND_OR_CATEGORY_LIST_TO_TREE = ajax().get('ucenterapi/internal/dict/getDictHierarchyTreeListByBrandAndCategory').format('json')
// 渠道列表
export const GET_DICT_CHANNEL_HIERARCHY_CONFIGURE_TREE_LIST = ajax().get('ucenter/api/ucenter/dictConfigure/getDictChannelHierarchyConfigureTreeList.json').format('json')
// 门店列表

export interface MarketChannelData {
  dictCode: string
  dictId: string
  dictLabel: string
  dictSort: number
  dictType: string
  dictValue: string
  value?: string
  label?: string
  id: string
  parentId: string
  parentIds: string
  parentIdsName: string
  channelBelongMarketClassify: string
  channelCode: string
  channelName: string
  children: MarketChannelData[]
}

export interface MarketLineData {
  id: string
  parentId: string
  parentIds: string
  parentIdsName: string
  name: string
  type: string
  belongMarketClassify: string
  belongDepartmentId: string
  belongDepartmentName: string
  sort: number
  level: number
  profitMarketingCenterName: string | null
  profitMarketingCenterId: string | null
  profitDepartmentName: string | null
  profitDepartmentId: string | null
  salesId: string | null
  children: MarketLineData[]
  disabled?: boolean
  [key: string]: any
}

export interface UserData {
  id: string
  mainUserId: string
  account: string
  status: number
  isDefault: number
  name: string
  no: string
  departmentNo: string
  workPostcode: string
  sex: 'MALE'
  birthday: string
  mobile: string
  mobileAreaCode: string
  isVerifyMobile: number
  innerTel: string
  outerTel: string
  weixin: string
  weixinQrcode: string
  fax: string
  qq: string
  email: string
  picture: string
  type: string
  address: string
  leader: string
  leaved: number
  startPeriod: string
  endPeriod: string
  joinDate: string
  idCard: string
  diploma: string
  maritalStatus: string
  age: string
  job: string
  permanentAddress: string
  personStatus: string
  loginDate: string
  pinyin: string
  initial: string
  createDate: string
  updateDate: string
  positionId: string
  positionName: string
  positionType: string
  positionTypeName: string
  departmentId: string
  departmentName: string
  departmentType: string
  departmentSuperId: string
  departmentSuperName: string
  shopId: string
  shopNo: string
  shopName: string
  orgType: string
  orgId: string
  orgNo: string
  orgName: string
  [key: string]: any
}

export interface ShopData {
  shopId: string
  shopName: string
  shopSimpleName: string
  shopNo: string
  shopFax: string | null
  shopZipcode: string | null
  shopTel: string
  shopPhotos: string | null
  shopPostalAddress: string | null
  shopRegion: string
  shopRegionPIds: string
  shopRegionPNames: string
  shopAddress: string
  shopIsPhysicalShop: number
  shopIsDataType: number
  shopCode: string | null
  shopType: string | null
  shopTypeName: string | null
  mtdsShopType: string | null
  mtdsShopTypeName: string | null
  shopManagementModelType: string
  shopManagementModelTypeName: string
  shopPositonType: string | null
  shopPositonTypeName: string | null
  shopDecorateType: string | null
  shopDecorateTypeName: string | null
  shopLastDecorateDt: string | null
  shopDueRectificationDt: string | null
  shopDueRectificationAdjustDt: string | null
  shopIsCoreStore: number
  shopClosed: number
  shopClosedReason: string
  shopDateOfOpening: string | null
  shopDateOfClosing: string | null
  shopCupboardArea: number | null
  shopCupboardUseArea: number | null
  shopCupboardUseMeter: number | null
  shopWardrobeArea: number | null
  shopDoorsArea: number | null
  shopBathroomArea: number | null
  shopWallDectArea: number | null
  shopMetalDoorsWindowsArea: number | null
  shopBigHomeArea: number | null
  shopHomeAccessoryArea: number | null
  shopTotalArea: number | null
  shopGroundFloorArea: number | null
  shopSecondFloorArea: number | null
  shopThirdFloorArea: number | null
  shopBrandCategoryStr: string
  shopBelongMarketClassify: string
  shopBelongMarketClassifyName: string
  shopLng: string
  shopLat: string
  shopLocationAddress: string
  shopDistance: number | null
  orgId: string
  orgNo: string
  orgName: string
  orgType: string
  remarks: string | null
  isGoldHousekeepShop: boolean | null
  [key: string]: any
}
