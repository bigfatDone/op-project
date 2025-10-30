/**
 * 总共有以下几种类型
 *
 * 1、文本输入： 等于、不等于、为空、非空、包含、左包含、右包含、不包含
 *
 * 2、数字输入： 等于、不等于、大于、大于等于、小于、小于等于
 *
 * 3、选项：等于、不等于、为空、非空
 *
 * 4、时间：范围内，范围外，今天，本周，本月，上月
 *
 */
export enum SIGN_ENUM {
  // TextSign
  EQ = 'EQ',
  NEQ = 'NE',
  EMPTY = 'IS_NULL',
  NOT_EMPTY = 'IS_NOT_NULL',
  CONTAIN = 'LIKE',
  LEFT_CONTAIN = 'LIKE_LEFT',
  RIGHT_CONTAIN = 'LIKE_RIGHT',
  NOT_CONTAIN = 'NOT_LIKE',

  // NumberSign
  GT = 'GT',
  GTE = 'GE',
  LT = 'LT',
  LTE = 'LE',

  // SelectSign
  // (已经包含在 TextSign 中的 EQ, NEQ, EMPTY, NOT_EMPTY)

  // DateSign
  RANGE = 'BETWEEN',
  NOT_RANGE = 'NOT_BETWEEN',
  TODAY = 'today',
  THIS_WEEK = 'thisWeek',
  THIS_MONTH = 'thisMonth',
  LAST_MONTH = 'lastMonth',
}

export type FormType = 'input' | 'select' | 'date' | 'number' | 'region'
export type TextSign = SIGN_ENUM.EQ | SIGN_ENUM.NEQ | SIGN_ENUM.EMPTY | SIGN_ENUM.NOT_EMPTY | SIGN_ENUM.CONTAIN | SIGN_ENUM.LEFT_CONTAIN | SIGN_ENUM.RIGHT_CONTAIN | SIGN_ENUM.NOT_CONTAIN
export type NumberSign = SIGN_ENUM.EQ | SIGN_ENUM.NEQ | SIGN_ENUM.GT | SIGN_ENUM.GTE | SIGN_ENUM.LT | SIGN_ENUM.LTE
export type SelectSign = SIGN_ENUM.EQ | SIGN_ENUM.NEQ | SIGN_ENUM.EMPTY | SIGN_ENUM.NOT_EMPTY
export type DateSign = SIGN_ENUM.RANGE | SIGN_ENUM.NOT_RANGE | SIGN_ENUM.TODAY | SIGN_ENUM.THIS_WEEK | SIGN_ENUM.THIS_MONTH | SIGN_ENUM.LAST_MONTH
export type RegionSign = SIGN_ENUM.EQ | SIGN_ENUM.NEQ
export type OperationOptions = Array<{ label: string, value: TextSign | NumberSign | SelectSign | DateSign | RegionSign, type: FormType }>

// TODO: 感觉之类类型有问题，还要加一个region？
export interface FormConfigBase {
  label: string
  property: string
  search?: boolean
  options?: SelectOptions
}

type FormConfigInput = FormConfigBase & {
  type: 'input'
  operationList?: TextSign[]
}

type FormConfigNumber = FormConfigBase & {
  type: 'number'
  operationList?: NumberSign[]
}

type FormConfigSelect = FormConfigBase & {
  type: 'select'
  operationList?: SelectSign[]
}

type FormConfigDate = FormConfigBase & {
  type: 'date'
  operationList?: DateSign[]
}

export type FormConfigRegion = FormConfigBase & {
  type: 'region'
  operationList?: RegionSign[]
  level?: number
}

type FormConfigEmpty = FormConfigBase & {
  type?: FormType
  operationList?: []
}

export type FormConfig = FormConfigInput | FormConfigNumber | FormConfigSelect | FormConfigDate | FormConfigRegion | FormConfigEmpty
export type SearchConfig = FormConfig & {
  type?: FormType
  operationOptions?: OperationOptions
}

export interface Condition {
  type: FormType | ''
  label?: string
  value: any
  property: string
  operationOptions: OperationOptions
  operation: SIGN_ENUM | ''
}

export interface ComponentResult {
  and: Condition[]
  or: Condition[]
}

export interface QueryItem {
  sign: SIGN_ENUM
  property: string
  value: any
}

export interface AdvanceParams {
  queryCriterias: QueryItem[]
  orQueryCriterias?: QueryItem[][] | never[]
}

export type SearchDialogResult =
  | { status: 'cancel' | 'reset' }
  | { status: 'ok', data: ComponentResult }

export type DialogParams = [SearchConfig[]] | [SearchConfig[], ComponentResult]

export type SelectOptions = Array<{ label: string, value: string | number | boolean }>

export interface SmartQueryParams {
  pageNo: number
  pageSize: number
  queryCriterias?: QueryItem[] | undefined
  orQueryCriterias?: QueryItem[][] | never[]
}
