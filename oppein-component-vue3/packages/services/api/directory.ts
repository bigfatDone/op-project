import AjaxConfig from '../https/convertors/ajax-config'

const ajax = () => new AjaxConfig()

// 根据 字典类型列表 获取字典信息哈希
export const GET_DIC_BY_TYPE = ajax().post('/ucenter/api/ucenter/dict/getDictMapByTypeList').format('json').setCache({
  methods: ['post'],
})
export const GET_TREE_DIC_BY_CODE = ajax().get('/mtdsbase/internal/cache/getUCDictCOTreeListByRegexpLeftCode').format('json')
export const GET_MENU_BY_CURRENT_USER = ajax().post('/ucenterapi/internal/menu/listMenuOfFilterRangeByAccount').format('json')

export interface DictData {
  children?: DictData[] | null
  id: string
  label: string
  value: string
  code: string
  sort: number
  type: string
  parentId: string
  parentIds: string
  parentIdsName: string
  effective: 1 | 0
}

export interface MenuData {
  code: string
  href: string
  icon: string
  iconColor?: string
  id: string
  isShow: 0 | 1
  name: string
  param: string
  parentId: string
  permission: string
  platformType: string
  remarks: string
  routeName?: string
  sort: number
  target: string
  type: string
}

interface BrandCategory {
  brandCode: string
  brandName: string
  categoryCode: string
  categoryName: string
}

interface Department {
  departmentId: string
  departmentParentId: string
  departmentName: string
  departmentNo: string
  departmentType: string
  orgType: string
}

interface Position {
  positionId: string
  positionName: string
  positionType: string
}

interface Role {
  roleId: string
  roleCode: string
  roleName: string
  systemCode: string
}

export interface UserInfo {
  mainUserId: string
  id: string
  name: string
  account: string
  picture: string | null
  mobile: string
  mobileAreaCode: string | null
  weixin: string | null
  weixinQrcode: string | null
  email: string | null
  qq: string | null
  address: string
  orgId: string
  orgNo: string
  orgName: string
  shopId: string | null
  shopName: string | null
  shopNo: string | null
  region: string | null
  token: string | null
  innerTel: string
  outerTel: string
  globalId: string
  mtdsUserId: string
  userName: string
  password: string | null
  marketId: string
  marketNo: string
  marketName: string
  shopCode: string | null
  brandCategorys: BrandCategory[]
  departments: Department[]
  positions: Position[]
  roles: Role[]
  loginUserCategory: string
}
