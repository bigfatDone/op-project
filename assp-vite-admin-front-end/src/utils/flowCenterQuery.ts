export type ValueType = string[] | number[]
export type FlowSearchParams = Record<string, string[] | number[] | string | number | Record<string, string[] | number[] | string | number>>
export type ProcessInstanceParam = Record<string, { queryType: string; value: ValueType }>

interface FormTableParam {
  formTableName: string
  selectFieldList: SelectFieldParam[]
}

interface SelectFieldParam {
  fieldName?: string
  value?: ValueType
  queryType: string
  selectFieldList?: SelectFieldParam[]
}

export interface MongoDbParam {
  formTableParam?: FormTableParam[]
  pageNo: number
  pageSize: number
  processInstanceParam?: ProcessInstanceParam
}

/**
 *  处理工作流中心实例复杂查询和指定返回数据的接口
 *
 * searchParams
 *
 * 1、{key:value}, 搜索key=value的数据
 *
 * 2、{sign: {key: value}}，搜索key与value是sign关系的数据，比如{eq: {key1: 'value1'}}，搜索key eq(等于) value1的数据
 *
 * @param {String} table 表名
 * @param {Object} searchParams 搜索字段，搜索字段会自动生成返回字段
 * @returns
 */
export function getFlowCenterParams(table: string, searchParams: FlowSearchParams, condition = 'AND') {
  const signList = new Set(['LIKE', 'EQ', 'IN', 'LT', 'GT', 'LE', 'GE', 'BETWEEN'])
  const _params: FormTableParam = {
    formTableName: table,
    selectFieldList: [],
  }
  /**
   * 需要搜索的key
   * 1、{key:value}, 搜索key=value的数据
   * 2、{sign: {key: value}}，搜索key与value是sign关系的数据，比如{eq: {key1: 'value1'}}，搜索key eq(等于) value1的数据
   */
  if (searchParams) {
    for (let key in searchParams) {
      // 2、{sign: {key: value}}，搜索key与value是sign关系的数据，比如{eq: {key1: 'value1'}}，搜索key eq(等于) value1的数据
      if (signList.has(key.toLocaleUpperCase())) {
        if (Object.keys(searchParams[key]).length === 0) continue
        Object.entries(searchParams[key]).forEach(([_key, _value]) => {
          _params.selectFieldList.push({
            fieldName: _key,
            value: typeof _value === 'string' || typeof _value === 'number' ? [_value] : _value,
            queryType: key.toLocaleUpperCase(),
          })
        })
      } else {
        // 1、{key:value}, 搜索key=value的数据
        const _val = searchParams[key] as ValueType
        if (Array.isArray(_val) && _val.length > 0) {
          _params.selectFieldList.push({
            fieldName: key,
            value: _val,
            queryType: 'IN',
          })
        } else if ((typeof _val === 'string' || typeof _val === 'number') && _val !== '') {
          _params.selectFieldList.push({
            fieldName: key,
            value: [_val] as ValueType,
            queryType: 'LIKE',
          })
        }
      }
    }
  }
  if (condition === 'AND' || !condition) {
    return _params
  } else {
    const _selectFieldList = _params.selectFieldList
    _params.selectFieldList = [
      {
        queryType: 'OR',
        selectFieldList: _selectFieldList,
      },
    ]
    return _params
  }
}

/**
 * assp快速查询入参生成
 * @param key
 * @param value
 * @param group
 * @param operation
 * @param relation
 * @returns
 */
export function getAsspApiParams(
  key: string,
  value: any,
  relation?: 'AND' | 'OR',
  operation?: 'LIKE' | 'IN' | 'BETWEEN' | 'EQ',
  group?: string
) {
  return {
    property: key,
    value,
    group: group || 'main',
    operation: operation || 'LIKE',
    relation: relation || 'AND',
  }
}
