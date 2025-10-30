import { getRuleDefine, handleConditionKeys } from './utils'
import { highlightEle, getModelFormItem, removeHighlightEle } from '../formUtils'

/**
 * 高亮条件字段
 * @param {*} formInstanceId
 * @param {*} ruleId
 */
export async function highlightConditionEle(formInstanceId, ruleId) {
  // 先清空所有的高亮
  removehighlightConditionEle()

  const define = await getRuleDefine(formInstanceId, ruleId)

  if (define) {
    // 后续要在规则定义配置总增加作用字段的配置
    const conditionFields = define.def.condition_fields
    const conditionKey = handleConditionKeys(conditionFields)
    if (!conditionKey.length) return
    highlightEle(
      conditionKey.map(x => `data.${x}`),
      'op-check-rule__condition'
    )
  }
}
/**
 * 删除条件高亮dom
 */
export function removehighlightConditionEle() {
  removeHighlightEle('.op-check-rule__condition')
}

/**
 * 设置错误提示
 * @param {*} info 规则返回的比较错误数据
 * @returns
 */
export function setRuleErrorMsg(info) {
  if (!info) return
  let error = {}
  for (let key in info) {
    error[`data.${key}`] = {}
    error[`data.${key}`].message = info[key]
  }
  const _errorKey = Object.keys(error)
  for (let item of document.querySelectorAll('[model-name]')) {
    const parent = getModelFormItem(item)
    if (!parent) {
      continue
    }
    if (_errorKey.includes(item.getAttribute('model-name'))) {
      // 判断表单项是否已经有错误提示
      const hadErrorDiv = parent.querySelector('.op-check-rule__error-message')
      const message = error[item.getAttribute('model-name')].message || ''
      // 如果已经存在错误信息，只更新信息
      if (hadErrorDiv) {
        hadErrorDiv.querySelector('span').innerHTML = message
        continue
      }
      // 创建错误信息展示元素
      const messageDiv = document.createElement('div')
      // 样式写在onlineForm.vue文件中
      messageDiv.className = 'op-check-rule__error-message'

      // 信息icon
      const iconDom = document.createElement('i')
      iconDom.className = 'el-icon-info'
      messageDiv.appendChild(iconDom)

      const msgText = document.createElement('span')
      msgText.innerHTML = message
      messageDiv.appendChild(msgText)

      const maskDiv = document.createElement('div')
      maskDiv.className = 'op-check-rule__error-mask'

      // FIXME: 这里存在多余的style属性，后期优化
      parent.style.position = 'relative'
      parent.style.zIndex = '1'
      parent.appendChild(messageDiv)
      parent.insertBefore(maskDiv, parent.firstChild)
    } else {
      // 如果不是错误的字段，就要该字段的历史错误信息
      removeAllRuleErrorMsg(parent)
    }
  }
}

/**
 * 删除rule message的dom元素
 */
export function removeAllRuleErrorMsg(ele) {
  let _element = null
  _element = ele ? ele : document
  const messageDoms = _element.querySelectorAll('.op-check-rule__error-message')
  const maskDoms = _element.querySelectorAll('.op-check-rule__error-mask')
  for (let dom of messageDoms) {
    dom.remove()
  }
  for (let dom of maskDoms) {
    dom.remove()
  }
}
