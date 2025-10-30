import { getFormValueList } from '@/helper/utils'
import formContent from '../../api/formContent'

/**
 * 通过选择器检查form中对应的值是否都存在
 * const obj = {
 *    selector: {
 *      key1: '1',
 *      key2: '2'
 *    },
 *    test: {
 *      key3: ''
 *    }
 * }
 *
 * checkValueExist(obj, [selector.key1, test.key3]) // false
 * @param {*} formContext 表单对象
 * @param {*} selectors 选择器
 * @returns
 */
export function checkValueExist(formContext, selectors) {
  let _values = getFormValueList(formContext, ...selectors)
  return _values.every(x => !!x)
}

/**
 * 将规范返回的数据设置到表单
 * @param {*} formContext 表单对象
 * @param {*} val 规则返回数据
 */
export function setRuleValueToForm(formContext, val) {
  for (let key in val) {
    const [tableName, field] = key.split('.')
    if (tableName && field) {
      if (!formContext[tableName]) {
        formContext[tableName] = {}
      }
      formContext[tableName][field] = val[key]
    }
  }
}

/**
 * 获取FormInstanceId
 */
export function getFormInstanceId(data) {
  let id = ''
  Object.values(data).forEach(item => {
    if (item.form_instance_id) {
      id = item.form_instance_id
    }
    if (id) {
      return
    }
  })
  return id
}

/**
 * 获取规则定义
 */
const CACHE_RULE_DEFINE = {}
export async function getRuleDefine(formInstanceId, ruleId) {
  let ruleDefine = []
  if (CACHE_RULE_DEFINE[formInstanceId]) {
    ruleDefine = CACHE_RULE_DEFINE[formInstanceId]
  } else {
    const formRes = await formContent.getFormDefineById(formInstanceId)
    const { extendData } = formRes
    if (extendData) {
      ruleDefine = JSON.parse(extendData)
      CACHE_RULE_DEFINE[formInstanceId] = ruleDefine
    }
  }
  if (ruleId) {
    const rule = ruleDefine.find(x => x.name === ruleId)
    return rule
  } else {
    return ruleDefine
  }
}

/**
 *  获取条件值
 *  TODO: 这里目前只做了主表的情况，如果有子表的情况，需要再做处理
 *  目前采取过滤子表字段的方式
 * @param {*} id
 * @param {*} ruleId
 * @param {*} formData 规则需要的表单数据，这里一般会将子表数据拉平到主对象中
 * @returns
 */
export async function getConditionValue(formInstanceId, ruleId, formData) {
  const define = await getRuleDefine(formInstanceId, ruleId)
  const subTableName = getSubTableNameFromValue(formData)
  if (define) {
    let conditionFields = []
    if (subTableName.length > 0) {
      conditionFields = define.def.condition_fields.filter(item => {
        return !subTableName.includes(item.field_name.split('#')[0])
      })
    } else {
      conditionFields = define.def.condition_fields
    }
    const conditionKey = handleConditionKeys(conditionFields)
    const vals = getFormValueList(formData, ...conditionKey)
    const object = {}
    conditionKey.forEach((key, index) => {
      object[key] = vals[index]
    })
    return object
  } else {
    return null
  }
}

// TODO: 这里先写死装修样品的两个特殊字段
export function handleConditionKeys(fields) {
  const conditionKey = fields.reduce((pre, cur) => {
    const path = cur.field_name.replace('#', '.')
    pre.push(path)
    if (path.indexOf('ni_yan_shou_mian_ji') > -1) {
      pre.push('dyfo_hx_subsidy_assp.yan_shou_mian_ji')
    }
    if (path.indexOf('ni_bu_tie_mian_ji') > -1) {
      pre.push('dyfo_hx_subsidy_assp.zx_bu_tie_mian_ji')
    }
    if (path.indexOf('yan_qi_yan_shou_tian_shu') > -1) {
      pre.push('dyfo_hx_subsidy_assp.yan_qi_yan_shou_tian_shu')
    }
    if (path.indexOf('yf_zx_ni_fei_biao_qu') > -1) {
      pre.push('dyfo_yfhx_assp_biz.hx_zx_fei_biao_qu')
    }
    if (path.indexOf('chan_pin_lei_bie') > -1) {
      pre.push('dyfo_hx_subsidy_assp.chan_pin_lei_bie')
    }
    return pre
  }, [])
  return conditionKey
}

/**
 * 根据表单数据获取子表表名
 */
function getSubTableNameFromValue(formData) {
  const subTableName = []
  Object.values(formData).forEach(val => {
    if (val.initData && Object.keys(val.initData).length > 0) {
      subTableName.push(...Object.keys(val.initData))
    }
  })
  return subTableName
}

/**
 *  获取回调值
 * @param {*} id
 * @param {*} ruleId
 * @param {*} formData 表单数据
 * @returns
 */
export async function getCallBackValue(formInstanceId, ruleId, formData) {
  const define = await getRuleDefine(formInstanceId, ruleId)
  if (define) {
    const callbackFields = define.def.callback_fields
    const callbackKey = callbackFields.map(item => {
      return item.field_name.replace('#', '.')
    })
    const vals = getFormValueList(formData, ...callbackKey)
    const object = {}
    callbackKey.forEach((key, index) => {
      object[key] = vals[index]
    })
    return object
  } else {
    return null
  }
}
