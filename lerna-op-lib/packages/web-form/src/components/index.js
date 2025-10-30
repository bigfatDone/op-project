import '@/assets/icon/iconfont.css'
// import '@third-part/hotent-ui/lib/hotent-ui.css';
// import '../../../hotent-ui/lib/hotent-ui.css'
import i18n from '@/lang/index.js'
import '@third-part/hotent-ui/lib/hotent-ui.css'
import '@/assets/css/customer.css'
import '@/assets/css/form.css'
import validate from '@/core/validate.js'
import dict from '@/lang/dict.js'
import deepmerge from 'deepmerge'
import OpOnlineForm from '@/components/webForm'
import {
  getOnlineFormData,
  checkFormDataDiffrence,
  removeAllHighlightEle,
  updateOnlineFormData,
} from '@/core/formUtils'
import { emitFormEvent } from '@/bus/CustomEvent'

import {
  checkValueExist,
  setRuleValueToForm,
  checkCallbackRules,
  checkCompareRules,
  setRuleErrorMsg,
  getRuleDataByForm,
  checkFormDataChangeWithoutGetRule,
  removeAllRuleErrorMsg,
  diffFormDataByRuleDefine,
} from '@/core/rule/index.js'

const addFormValidateJs = (app, lang = 'zh-CN') => {
  if (app.$validator) {
    for (let rule in validate) {
      app.$validator.rules[rule] = validate[rule]
    }
    app.$validator.dictionary.container = deepmerge(dict, app.$validator.dictionary.container, { clone: true })
    app.$validator.locale = lang
  }
}
export {
  addFormValidateJs,
  i18n,
  getOnlineFormData,
  checkValueExist,
  setRuleValueToForm,
  checkCallbackRules,
  checkCompareRules,
  getRuleDataByForm,
  setRuleErrorMsg,
  checkFormDataChangeWithoutGetRule,
  removeAllRuleErrorMsg,
  emitFormEvent,
  checkFormDataDiffrence,
  removeAllHighlightEle,
  updateOnlineFormData,
  diffFormDataByRuleDefine,
}
export default OpOnlineForm
