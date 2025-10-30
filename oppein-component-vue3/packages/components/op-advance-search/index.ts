import { useCreateApi } from '@oppein-component-plus/hooks'
import { type MaybeRef, computed, h, ref, unref, useSlots } from 'vue'
import Dialog from './Search.vue'
import type { AdvanceParams, ComponentResult, Condition, DialogParams, FormConfig, FormType, OperationOptions, SearchConfig, SearchDialogResult, SelectOptions } from './types'
import { SIGN_ENUM } from './types'
import ConditionComp from './MultipleInput.vue'
import Button from './AdvanceButton.vue'
import SearchItemWrap from './Wrap.vue'

export type { AdvanceParams, ComponentResult, Condition, DialogParams, SearchDialogResult, FormConfig, FormType, OperationOptions, SearchConfig, SelectOptions }
export { SIGN_ENUM } from './types'

const operationOptions: OperationOptions = [
  // Text Sign Options
  { label: '等于', value: SIGN_ENUM.EQ, type: 'input' },
  { label: '不等于', value: SIGN_ENUM.NEQ, type: 'input' },
  { label: '为空', value: SIGN_ENUM.EMPTY, type: 'input' },
  { label: '非空', value: SIGN_ENUM.NOT_EMPTY, type: 'input' },
  { label: '包含', value: SIGN_ENUM.CONTAIN, type: 'input' },
  { label: '左包含', value: SIGN_ENUM.LEFT_CONTAIN, type: 'input' },
  { label: '右包含', value: SIGN_ENUM.RIGHT_CONTAIN, type: 'input' },
  { label: '不包含', value: SIGN_ENUM.NOT_CONTAIN, type: 'input' },

  // Number Sign Options
  { label: '等于', value: SIGN_ENUM.EQ, type: 'number' },
  { label: '不等于', value: SIGN_ENUM.NEQ, type: 'number' },
  { label: '大于', value: SIGN_ENUM.GT, type: 'number' },
  { label: '大于等于', value: SIGN_ENUM.GTE, type: 'number' },
  { label: '小于', value: SIGN_ENUM.LT, type: 'number' },
  { label: '小于等于', value: SIGN_ENUM.LTE, type: 'number' },

  // Select Sign Options
  { label: '等于', value: SIGN_ENUM.EQ, type: 'select' },
  { label: '不等于', value: SIGN_ENUM.NEQ, type: 'select' },
  { label: '为空', value: SIGN_ENUM.EMPTY, type: 'select' },
  { label: '非空', value: SIGN_ENUM.NOT_EMPTY, type: 'select' },

  // Date Sign Options
  { label: '范围内', value: SIGN_ENUM.RANGE, type: 'date' },
  { label: '范围外', value: SIGN_ENUM.NOT_RANGE, type: 'date' },
  { label: '今天', value: SIGN_ENUM.TODAY, type: 'date' },
  { label: '本周', value: SIGN_ENUM.THIS_WEEK, type: 'date' },
  { label: '本月', value: SIGN_ENUM.THIS_MONTH, type: 'date' },
  { label: '上月', value: SIGN_ENUM.LAST_MONTH, type: 'date' },

  // Region Sign Options
  { label: '等于', value: SIGN_ENUM.EQ, type: 'region' },
  { label: '不等于', value: SIGN_ENUM.NEQ, type: 'region' },
]

// 筛选关系选择
function getSignOptions(type: FormType, operationList: SIGN_ENUM[]): OperationOptions {
  return operationOptions.filter((item) => {
    return operationList.includes(item.value) && item.type === type
  })
}

/**
 * 创建高级搜索
 * @param formConfig 表单配置，用于生成搜索条件和条件对应的交互类型
 * @param config  配置项, id: 弹窗id, defaultKeys: 默认搜索条件
 * @returns AdvanceSearch
 */
export function OpAdvanceSearch(formConfig: MaybeRef<FormConfig[]>, defaultKeys: string[], config?: {
  elId?: string
  componentId?: string
}) {
  const searchConfig = computed<SearchConfig[]>(() => {
    const _formConfig = unref(formConfig).filter(x => x.search !== false)
    return _formConfig.map((item) => {
      if (!item.type) {
        item.type = item.options ? 'select' : 'input'
      }
      const _item: SearchConfig = { ...item }
      if (_item.type === 'select') {
        _item.operationList = _item.operationList || [
          SIGN_ENUM.EMPTY,
          SIGN_ENUM.EQ,
          SIGN_ENUM.NEQ,
          SIGN_ENUM.NOT_EMPTY,
        ]
      }
      else if (_item.type === 'number') {
        _item.operationList = _item.operationList || [
          SIGN_ENUM.EQ,
          SIGN_ENUM.GT,
          SIGN_ENUM.GTE,
          SIGN_ENUM.LT,
          SIGN_ENUM.LTE,
          SIGN_ENUM.NEQ,
        ]
      }
      else if (_item.type === 'input') {
        _item.operationList = _item.operationList || [
          SIGN_ENUM.CONTAIN,
          SIGN_ENUM.EMPTY,
          SIGN_ENUM.EQ,
          SIGN_ENUM.LEFT_CONTAIN,
          SIGN_ENUM.NEQ,
          SIGN_ENUM.NOT_CONTAIN,
          SIGN_ENUM.NOT_EMPTY,
          SIGN_ENUM.RIGHT_CONTAIN,
        ]
      }
      else if (_item.type === 'date') {
        _item.operationList = _item.operationList || [
          SIGN_ENUM.RANGE,
          SIGN_ENUM.NOT_RANGE,
          SIGN_ENUM.TODAY,
          SIGN_ENUM.THIS_WEEK,
          SIGN_ENUM.THIS_MONTH,
          SIGN_ENUM.LAST_MONTH,
        ]
      }
      else if (_item.type === 'region') {
        _item.operationList = _item.operationList || [
          SIGN_ENUM.EQ,
          SIGN_ENUM.NEQ,
        ]
      }

      if (_item.type && _item.operationList) {
        _item.operationOptions = getSignOptions(_item.type, _item.operationList)
      }
      return _item
    })
  })

  /* 当前查询条件，会缓存上一次的搜索条件 */
  const currentAdvanceCondition = ref<ComponentResult>({
    or: [],
    and: [],
  })

  const currentSimpleCondition = ref<ComponentResult>({
    and: [],
    or: [],
  })

  const currentActiveCondition = ref<ComponentResult>({
    and: [],
    or: [],
  })

  // 缓存defaultKeys，有两个输入来源
  // 1. 通过配置项传入
  // 2. 缓存用户选择后的参数
  function setDefaultKeys() {
    const keys = currentSimpleCondition.value.and.map(item => item.property)
    if (config?.componentId) {
      sessionStorage.setItem(config.componentId, JSON.stringify(keys))
    }
  }
  function getDefaultKeys() {
    let keys
    if (config?.componentId) {
      keys = sessionStorage.getItem(config?.componentId)
    }
    if (keys) {
      return JSON.parse(keys)
    }
    else {
      return defaultKeys
    }
  }

  // 高级搜索弹窗
  const [PromiseTemplate] = useCreateApi<SearchDialogResult, DialogParams>(Dialog, config?.elId)

  function validFormConfig() {
    // 校验defaultKeys是否合法
    if (!Array.isArray(defaultKeys)) {
      throw new TypeError('defaultKeys should be an array')
    }
    if (defaultKeys.length === 0) {
      console.warn('defaultKeys should not be empty')
    }
    if (defaultKeys && defaultKeys.length > 5) {
      console.warn('defaultKeys should be less than 5')
      defaultKeys = defaultKeys.slice(0, 5)
    }
    // 校验表单配置
    const _formConfig = unref(formConfig)
    // 校验formConfig是否合法
    if (!Array.isArray(_formConfig)) {
      throw new TypeError('formConfig should be an array')
    }

    _formConfig.forEach((config, index) => {
      if (typeof config !== 'object' || config === null) {
        console.warn(`formConfig[${index}] should be an object`)
      }

      if (Object.prototype.hasOwnProperty.call(config, 'type')) {
        if (config.type === 'select' && !config.options) {
          console.warn(`formConfig[${index}]  with type 'select' is missing 'options' property`)
        }
      }
      if (Object.prototype.hasOwnProperty.call(config, 'operationList')) {
        (config.operationList ?? []).forEach((operation, opIndex) => {
          if (!Object.values(SIGN_ENUM).includes(operation)) {
            console.warn(`formConfig[${index}].operationList[${opIndex}]: ${operation} is not a valid SIGN_ENUM value`)
          }
        })
      }
    })
  }

  validFormConfig()

  /**
   *  获取高级查询条件
   * @returns AdvanceParams[] | null
   */
  async function getAdvanceParams(): Promise<{ status: true, data: AdvanceParams } | { status: false, data: null }> {
    const _searchConfig = unref(searchConfig)
    try {
      const result = await PromiseTemplate.start(_searchConfig, currentAdvanceCondition.value)
      if (result.status === 'ok') {
        resetSimpleParams()
        currentAdvanceCondition.value = result.data
        return {
          status: true,
          data: transformParams(result.data),
        }
      }
      else if (result.status === 'cancel') {
        return {
          status: false,
          data: null,
        }
      }
      else if (result.status === 'reset') {
        resetAdvanceParams()
        const res = await getSimpleParams()
        return {
          status: true,
          data: res.data,
        }
      }
      else {
        return {
          status: false,
          data: null,
        }
      }
    }
    catch (error) {
      console.log(error)
      return {
        status: false,
        data: null,
      }
    }
  }

  /**
   * 重置高级查询条件
   */
  function resetAdvanceParams() {
    currentAdvanceCondition.value = {
      and: [],
      or: [],
    }
  }

  /**
   * 获取快速搜索条件
   * @returns AdvanceParams[] | null
   */
  async function getSimpleParams() {
    resetAdvanceParams()
    setDefaultKeys()
    return {
      status: true,
      data: transformParams(currentSimpleCondition.value),
    }
  }

  /**
   *  设置快速查询条件
   * @param key
   * @param value
   */
  async function setSimpleParams(key: string, value: string | number | boolean) {
    const condition = currentSimpleCondition.value.and.find(item => item.property === key)
    if (condition) {
      condition.value = value
    }
    else {
      const _searchConfig = unref(searchConfig)
      const config = _searchConfig.find(item => item.property === key)
      if (config) {
        currentSimpleCondition.value.and.push({
          label: config.label,
          property: key,
          operation: SIGN_ENUM.CONTAIN,
          operationOptions: [],
          value,
          type: config.type || 'input',
        })
      }
    }
  }
  /**
   * 重置快速查询条件
   */
  function resetSimpleParams() {
    currentSimpleCondition.value.and.forEach((item) => {
      item.value = ''
    })
  }

  /**
   * 转换查询条件
   * @param conditions
   * @returns AdvanceParams[]
   */
  function transformParams(conditions: ComponentResult): AdvanceParams {
    const params: AdvanceParams = {
      queryCriterias: [],
    }
    currentActiveCondition.value = conditions
    conditions.and.forEach((item) => {
      if (item.operation && item.property) {
        // 这里要细分值的类型
        // 1、boolean值时，sign只能是eq,neq, 其他值都转成eq
        if (typeof item.value === 'boolean') {
          params.queryCriterias.push({
            sign: item.operation === SIGN_ENUM.EQ || item.operation === SIGN_ENUM.NEQ ? item.operation : SIGN_ENUM.EQ,
            property: item.property,
            value: item.value,
          })
        }
        else {
          params.queryCriterias.push({
            sign: item.operation,
            property: item.property,
            value: item.value || '',
          })
        }
      }
    })
    if (conditions.or && conditions.or.length > 0) {
      // TODO: 接口支持or and or 逻辑，目前前段交互只支持or，后续看需要再扩展
      params.orQueryCriterias = [[]]
      conditions.or?.forEach((item) => {
        if (item.operation && item.property) {
          if (typeof item.value === 'boolean') {
            params.orQueryCriterias?.[0].push({
              sign: item.operation === SIGN_ENUM.EQ || item.operation === SIGN_ENUM.NEQ ? item.operation : SIGN_ENUM.EQ,
              property: item.property,
              value: item.value,
            })
          }
          else {
            params.orQueryCriterias?.[0].push({
              sign: item.operation,
              property: item.property,
              value: item.value || '',
            })
          }
        }
      })
    }

    return params
  }

  /**
   * 重置查询条件
   */
  function resetParams() {
    resetAdvanceParams()
    resetSimpleParams()
    currentActiveCondition.value = currentSimpleCondition.value
  }

  /* 组件 */
  const isDot = computed(() => {
    return currentAdvanceCondition.value.and.length > 0 || currentAdvanceCondition.value.or?.length > 0
  })
  function AdvanceButton() {
    if (isDot.value) {
      return h(Button, { dot: true })
    }
    else {
      return h(Button, { dot: false })
    }
  }

  // 快速搜索组件
  function SimpleCondition() {
    const slot = useSlots()
    return h(ConditionComp, {
      'defaultKeys': getDefaultKeys(),
      'formConfig': searchConfig.value,
      'andCondition': currentSimpleCondition.value.and,
      'onUpdate:andCondition': (value: Condition[]) => currentSimpleCondition.value.and = [...value],
    }, () => slot.default?.())
  }

  return {
    getAdvanceParams,
    getSimpleParams,
    setSimpleParams,
    resetParams,
    SimpleCondition,
    AdvanceButton,
    currentActiveCondition,
  }
}

export {
  SearchItemWrap,
}
