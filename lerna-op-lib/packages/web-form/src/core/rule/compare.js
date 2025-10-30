import { reqWebApi } from '@/request/index'
import { setRuleErrorMsg, removeAllRuleErrorMsg } from './dom'

export async function checkCompareRules(
  data,
  options = {
    formType: 'checkRule',
    ruleId: 'rule1',
  }
) {
  const { formType, ruleId } = options
  const form = await reqWebApi(`dynamicform/defaultFormRuleHandler/COMPARE/${formType}/${ruleId}`, 'post', data)
  if (form.data && Object.keys(form.data).length > 0) {
    setRuleErrorMsg(form.data)
    return form.data
  } else {
    removeAllRuleErrorMsg()
    return null
  }
}
