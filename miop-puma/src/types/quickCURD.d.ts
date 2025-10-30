import { VNode, CreateElement } from 'node_modules/vue/types/index'

type ApiMethods = 'post' | 'get' | 'put' | 'delete'
type Sign = 'eq' | 'neq' | 'like'
type formType = 'input' | 'number' | 'switch' | 'rate' | 'color' | 'slider' | 'radio' | 'checkbox' | 'treeCheckbox' | 'select' | 'cascader' | 'time' | 'date' | 'datetime' | 'text' | 'button' | 'range' | 'daterange' | 'placeholder'
interface ApiConfig {
  url: string,
  methods: ApiMethods
  name: string
  alias: string
}
interface Combination {
  key: String,
  param: String
}
interface SelectOption {
  label: String,
  value: String | Number
}

/**
 * resource
 */

interface Resource {
  create: ApiConfig
  update: ApiConfig
  delete: ApiConfig
  read: ApiConfig
  list: ApiConfig
  export: ApiConfig
  import: ApiConfig,
  template: ApiConfig,
  batchEnable: ApiConfig,
  batchDisable: ApiConfig,
  customApi: ApiConfig[]
  optionsApi: ApiConfig[]
}

/**
 * form config
 */
type RowItem = ColItem[]
interface ColItem {
  type: formType
  label: string
  key: string
  span: number,
  combination?: Combination,
  config?: SelectOption,
  value?: any,
  options?: SelectOption[] | string,
  rules: any[],
  vnode?: string | (() => Vnode)
}

interface FormConfig {
  labelWidth: String,
  formItemList: RowItem[]
}

type extraFormItem = RowItem[]
/**
 * table
 */

interface Columns {
  name: string
  key: string
  /**
   *  column内容渲染函数
   *  @param h createElement方法
   *  @param props  同el-column的作用域插槽props
   */
  template?:(h: CreateElement, props:any) => VNode
  showTooltip?: boolean
  /**
   *  toolTip自定义内容渲染函数
   *  @param h createElement方法
   *  @param props  同el-column的作用域插槽props
   */
  tooltipTemplate?: (h: CreateElement, props:any) => VNode,
  toolTipPlacement?: (props: any) => 'top' | 'bottom' | 'left' | 'right'
  disabled?: boolean
  formatDate?: string
  width?: number | string
  type?: string

  initDisplayedColumn?: boolean
  initDisplayedColumnIndex?: number

  hidden?: boolean
  align?: 'center' | 'left' | 'right',

  // options: SelectOption[]
}
interface TableConfig {
  data: any[],
  bottomOffset: number
  updateToFix: number
  maxHeight: number,
  tableHeader: Columns[]
}

/**
 * search
 */
interface SearchConfig {
  formConfig: FormConfig
  cacheAction: boolean
  combinatorialSearch: boolean
}
interface SearchParams {
  key: String,
  value: String | Number,
  sign?: Sign,
  relation: 'or' | 'and' | 'not',
}

/**
 * page
 */
interface PageConfig {
  resource: Resource
  form: FormConfig
  table: TableConfig
  search: SearchConfig,
  extra: extraFormItem,
}


export {
  Resource,
  FormConfig,
  TableConfig,
  SearchConfig,
  PageConfig,
  extraFormItem
}
