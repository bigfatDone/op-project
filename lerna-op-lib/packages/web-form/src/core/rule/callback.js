import {
  setRuleValueToForm,
  checkValueExist,
  getFormInstanceId,
  getConditionValue,
  getCallBackValue,
  getRuleDefine,
} from './utils'
import {
  compareObjects,
  getOnlineFormData,
  checkFormDataDiffrence,
  removeHighlightEle,
  highlightEle,
} from '../formUtils'
import { highlightConditionEle, removehighlightConditionEle } from './dom'
import { getFormValueList } from '@/helper/utils'
import { reqWebApi } from '@/request/index'
import { Loading, Message } from 'element-ui'

const RULE_RES_MAP = new Map()
const RULE_ERROR_MSG = {
  MUTIPLE_RULE: '当前适配多条规则，请点击"查看规则"按钮参照后台维护的规则。',
  NO_RULE: '未能命中规则，请点击"查看规则"按钮参照后台维护的规则。',
}
window.__RULE_ERROR_MSG__ = RULE_ERROR_MSG

/**
 *  自动处理回显规则，传入需要监听的字段，当字段值发生变化时，自动发起请求获取规则
 * @param {*} selectors 需要监听的字段，一般是条件字段
 * @param {*} context 当前表单上下文
 * @param {*} requireSelectors 必填字段
 * @param {*} handler 外置钩子，可处理参数、赋值、是否立即执行、定义ruleid
 */
export function checkCallbackRules(selectors = [], context, requireSelectors, handler = {}) {
  const { paramHandler, setHandler, immediateCallback, ruleIdHandler } = handler

  function handleCallBack() {
    const ruleId = ruleIdHandler && ruleIdHandler() ? ruleIdHandler() : 'rule1'
    const _formData = JSON.parse(JSON.stringify(context.data))
    const _formDataList = []
    // 针对某些值进行自定义脚本处理，paramHandler必须返回数组对象
    if (paramHandler) {
      if (paramHandler && typeof paramHandler === 'function') {
        const newFormDataList = paramHandler(_formData)
        _formDataList.push(...newFormDataList)
      }
    } else {
      _formDataList.push(_formData)
    }

    // 以formDataList数据结构发起多个callback请求，获取多条规则记录
    const callbackRulePromiseList = _formDataList.map(data =>
      context.$req(`dynamicform/defaultFormRuleHandler/CALLBACK/checkRule/${ruleId}`, 'post', data)
    )
    const loadingInst = Loading.service({
      fullscreen: true,
      text: '规则获取中...',
    })
    Promise.all(callbackRulePromiseList)
      .then(resList => {
        resList.forEach((res, index) => {
          if (setHandler) {
            // setHandler，第一个参数是规则接口返回的数据，第二个参数是请求时的参数
            const resData = {}
            setRuleValueToForm(resData, res.data)
            setHandler(resData, _formDataList[index])
          } else {
            if (res.data && Object.keys(res.data).length > 0) {
              setRuleValueToForm(context.data, res.data)
            }
          }
        })
      })
      .catch(error => {
        Message.error(JSON.stringify(error))
      })
      .finally(() => {
        loadingInst.close()
      })
  }
  if (immediateCallback) {
    handleCallBack()
  }
  selectors.forEach(key => {
    context.$watch(key, (nval, oval) => {
      if (nval != oval && checkValueExist(context, requireSelectors || selectors)) {
        handleCallBack()
      }
    })
  })
}

/**
 * 主动触发规则接口，传入表单数据，返回规则数据
 * @param {*} data 表单数据
 * @param {*} options
 * @returns
 */
export async function checkCallbackRequest(
  data,
  options = {
    formType: 'checkRule',
    ruleId: 'rule1',
  }
) {
  const { formType, ruleId } = options
  const formInstanceId = getFormInstanceId(data)
  const loadingInst = Loading.service({
    fullscreen: true,
    text: '规则获取中...',
  })
  const form = await reqWebApi(
    `dynamicform/defaultFormRuleHandler/CALLBACK/${formType}/${ruleId}`,
    'post',
    data
  ).finally(() => {
    loadingInst.close()
  })
  if (form.status) {
    const noVal = !form.data || Object.values(form.data).every(x => !x)
    let resData = {}
    setRuleValueToForm(resData, form.data)
    removehighlightConditionEle()
    // ruleId中包含hidden，表示是隐藏规则，不需要报错提醒
    if (ruleId.indexOf('hidden') === -1) {
      if (noVal) {
        Message({
          duration: 0,
          type: 'error',
          showClose: true,
          message: window.__RULE_ERROR_MSG__['NO_RULE'],
        })
        highlightConditionEle(formInstanceId, ruleId)
      } else {
        const formDataStr = await getOnlineFormData()
        const condiftionObj = await getConditionValue(formInstanceId, ruleId, JSON.parse(formDataStr))
        const callbackObj = await getCallBackValue(formInstanceId, ruleId, resData)
        RULE_RES_MAP.set(formInstanceId + '_' + ruleId, {
          condition: condiftionObj,
          callback: callbackObj,
        })
      }
    }
    return {
      status: form.status,
      data: resData,
      message: form.message,
    }
  } else {
    if (form.code && form.code === '1190011') {
      Message({
        duration: 0,
        showClose: true,
        type: 'error',
        message: window.__RULE_ERROR_MSG__['MUTIPLE_RULE'],
      })
      highlightConditionEle(formInstanceId, ruleId)
    }
    return {
      status: form.status,
      data: null,
      message: form.message,
    }
  }
}

/**
 *  根据动态表单获取表单内的规则结果数据
 * @param {*} formData
 */
export async function getRuleDataByForm(formData) {
  const formInstanceId = getFormInstanceId(formData)
  const ruleDefine = await getRuleDefine(formInstanceId)
  ruleDefine.forEach(async rule => {
    const { name } = rule
    const condifyionObj = await getConditionValue(formInstanceId, name, formData)
    const callbackObj = await getCallBackValue(formInstanceId, name, formData)
    RULE_RES_MAP.set(formInstanceId + '_' + name, {
      condition: condifyionObj,
      callback: callbackObj,
    })
  })
  console.log('RULE_RES_MAP', RULE_RES_MAP)
  return RULE_RES_MAP
}

/**
 * 判断当前表单的数据是否存在条件字段被修改的情况
 * TODO: 这里没有处理多个规则的情况，如果出现多个规则，表单数据会互相影响结果
 * 例如：表单中只需要获取rule3的结果，但是该方法目前依然会判断rule1，rule2，这时就会认为rule1和rule2没有获取规则，返回false
 * @param {*} formData
 */
export async function checkFormDataChangeWithoutGetRule(formData, ruleName) {
  const formInstanceId = getFormInstanceId(formData)
  const ruleDefine = await getRuleDefine(formInstanceId)
  if (ruleDefine.length === 0) {
    return true
  }
  const currentRules = []
  const ruleNames = []
  /**
   * FIXME: 只拿rule1(装修规则) 和 rule3(厨电规则)的数据
   * 装修样品补贴中，最多会存在3组规则，rule1 装修规则，rule2 样品规则，rule3 厨电规则
   * 目前需求不具备自动校验样品规则，所以只校验装修规则和厨电规则
   */
  ruleDefine.forEach(rule => {
    const { name } = rule
    // FIXME: 暂时使用ruleName来判断是否只获取某个规则的数据
    if (ruleName) {
      if (name === ruleName && RULE_RES_MAP.has(formInstanceId + '_' + name)) {
        currentRules.push(RULE_RES_MAP.get(formInstanceId + '_' + name))
        ruleNames.push(name)
      }
    } else {
      if ((name === 'rule1' || name === 'rule3') && RULE_RES_MAP.has(formInstanceId + '_' + name)) {
        currentRules.push(RULE_RES_MAP.get(formInstanceId + '_' + name))
        ruleNames.push(name)
      }
    }
  })
  // 判断每一个currentRules的值是否跟formData的值一致
  // 目前只用判断条件字段，因为回调字段不会影响条件字段
  let flag = true
  for (let rule of currentRules) {
    const { condition } = rule
    const conditionKey = Object.keys(condition)
    const vals = getFormValueList(formData, ...conditionKey)
    const object = {}
    conditionKey.forEach((key, index) => {
      object[key] = vals[index]
    })
    const diff = {}
    compareObjects(condition, object, diff, '')
    console.log('condition diff', diff)
    if (Object.keys(diff).length > 0) {
      flag = false
      break
    }
  }
  removehighlightConditionEle()
  // 如果校验不通过，高亮条件字段
  if (!flag) {
    ruleNames.forEach(ruleName => {
      highlightConditionEle(formInstanceId, ruleName)
    })
  }

  return flag
}

export function diffFormDataByRuleDefine(formData, oldFormData) {
  const { status: originStatus, diff: originDiff } = checkFormDataDiffrence(formData, oldFormData, false)
  if (originStatus) {
    return {
      status: true,
      diff: [],
    }
  }

  const formInstanceId = getFormInstanceId(formData)
  const mapKeys = Array.from(RULE_RES_MAP.keys()).filter(key => key.indexOf(formInstanceId) > -1)
  const fieldsKey = []
  for (let key of mapKeys) {
    const { condition, callback } = RULE_RES_MAP.get(key)
    fieldsKey.push(...Object.keys(condition), ...Object.keys(callback))
  }
  // 自定义映射，客户端传进获取规则的对应关系数组
  const customMap = window.__CUSTOM_MAP__ || []
  // 去重fieldsKey
  const fields = Array.from(new Set([...fieldsKey, ...customMap]))
  // 过滤出originDiff，只保留fields中的字段
  const diff = originDiff.filter(key => fields.includes(key))
  // 高亮差别字段
  if (diff.length > 0) {
    const eleKeys = diff.map(key => 'data.' + key)
    removeHighlightEle('.op-check-diff__error-mask')
    highlightEle(eleKeys, 'op-check-diff__error-mask')
  }
  return {
    status: diff.length === 0,
    diff,
  }
}
