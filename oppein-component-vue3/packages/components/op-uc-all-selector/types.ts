import type { DictData, ShopData } from '@oppein-component-plus/services'

export type { UserData, ShopData } from '@oppein-component-plus/services'

export type tabsType = 'oppein_department' | 'oppein_person' | 'agent_classify' | 'agent_position' | 'agent_skill' | 'agent_market' | 'agent_person' | 'agent_shop'

export interface Collection {
  department?: DepartmentChecked[]
  users?: UserChecked[]
  position?: PositionChecked[]
  markets?: MarketChecked[]
  skills?: SkillChecked[]
  classify?: ClassifyChecked[]
  shops?: ShopChecked[]
}

export interface UCAllSelectorDialogProps {
  currentSelected?: Collection | null
  excludeUserNoList?: string[]
  tabsConfig?: Array<tabsType>
  classify?: string[]
  title?: string
  // 是否实体门店（默认：0未定义，1实体，2虚拟）
  shopIsPhysicalShop?: ShopIsPhysicalShop
}

export interface UserChecked {
  id: string
  name: string
  userId: string
  userName: string
  account: string
  orgNo: string
  orgId: string
  departmentNo: string
  positionType: string
}

/** ************************ 商场选择 */
export interface MarketChecked {
  orgId: string
  orgName: string
  orgNo: string
  orgRegion: string
}
export interface MarketData {
  orgId: string
  orgName: string
  orgSimpleName: string
  orgNo: string
  orgFax: string | null
  orgZipcode: string | null
  orgTel: string | null
  orgPostalAddress: string | null
  orgRegion: string
  orgRegionPidsName: string
  orgAddress: string
  orgRemarks: string | null
  orgAgentType: string
  orgAgentTypeName: string
  orgAgentCode: string | null
  orgIsDataType: number
  orgIsValidAgent: number
  orgAgentNature: string
  orgAgentNatureName: string | null
  orgCreateDate: number
  [key: string]: any
}

/** ***************** 专业能力 */
export interface SkillChecked {
  id: string
  brandCode: string
  brandName: string
  categoryCode: string
  categoryName: string
  brandId: string
  categoryId: string
  brandCategoryCode?: string
  brandCategoryName?: string
  checked?: boolean
}

export interface BrandCategory {
  id: string
  parentId?: string
  parentIds?: string
  type?: string
  composeDictIds: string
  composeDictLabels: string
  composeDictValues: string
  composeDescription: string
  composeIsAvailable: number
  dictId: string
  dictValue: string
  dictLabel: string
  dictType: string
  dictCode: string
  dictPlatformType?: string
}

export interface SkillListData extends BrandCategory {
  checked?: boolean
  children: SkillChecked[]
}
export interface BrandCategoryData extends BrandCategory {
  children: BrandCategory[]
}

/** **************************** 部门请求数据和选择数据 */
export interface DepartmentData {
  children: DepartmentData[] | null
  id: string
  isDataType?: any
  level?: number
  name: string
  no?: string
  oppeinType?: string
  orgId?: string
  superiorDelFlag?: string
  superiorId: string
  type?: string
}

export interface DepartmentChecked {
  deptId: string
  orgNo?: string
  deptName: string
}

/** ******************** 岗位选择 */
export interface PositionChecked {
  id: string
  type: string
  label: string
  marketClassify: string
  marketClassifyName: string
  positionId: string
  positionType: string
  positionValue: string
  positionName: string
}

export interface PositionData extends DictData {
  marketClassify: string
  positionValue: string
  marketClassifyName: string
}

/** ***************************** 线别选择 */
export interface ClassifyChecked {
  classifyId: string
  classifyName: string
}

/** ************************ 门店选择 */
export interface ShopChecked extends ShopData {}

/**
 * 是否实体门店（默认：0未定义，1实体，2虚拟）
 */
export type ShopIsPhysicalShop = 0 | 1 | 2
