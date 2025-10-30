import i18n from '@/lang/index.js'
import HotentUi from '@third-part/hotent-ui'
// import HotentUi from '../../../../../hotent-ui/src/components/index'
// import HotentUi from 'hotent-ui'
import '@/core/directive.js'
import {
  checkValueExist,
  setRuleValueToForm,
  checkCallbackRules,
  checkCompareRules,
  setRuleErrorMsg,
  removeAllRuleErrorMsg,
  checkCallbackRequest,
} from '@/core/rule/index.js'
import { getActiveFormControlInst } from '@/core/formUtils.js'
import user from '@/store/user.js'
import dialog from '@/store/dialogStore.js'
import index from '@/store/index.js'
import ucenterDic from '@/store/ucenterDic.js'
import filesUpload from '@/store/filesUpload'
import dynamicConfig from '@/store/dynamicConfig.js'

import Formulas from '@/core/formulas.js'
import OpOnlineForm from './OpWebForm.vue'
import OpPermissionOnlineForm from './OpPermissionWebForm.vue'
import OnlineForm from './OnlineForm'

import baseUrlInst from '@/request/baseURL'
import { reqWebApi } from '@/request/index'

import CustomEvent from '@/bus/CustomEvent.js'
const OpWebForm = {
  version: '1.0.0',
  OpOnlineForm,
}

OpWebForm.install = (Vue, opts = {}) => {
  const { store, subAppCode, env = 'pro' } = opts
  if (!store) {
    throw new Error('请注册vuex')
  }
  if (!subAppCode) {
    throw new Error('请填写subAppCode')
  }
  baseUrlInst.init(env)
  sessionStorage.setItem('__PLUGIN_SUB_APPCODE__', subAppCode)
  store.registerModule('webFormIndex', index)
  store.registerModule('webFormUser', user)
  store.registerModule('webFormDialog', dialog)
  store.registerModule('webFormUcenterDic', ucenterDic)
  store.registerModule('webFormFilesUpload', filesUpload)
  store.registerModule('webFormDynamicConfig', dynamicConfig)
  Vue.use(HotentUi, {
    i18n: (key, value) => i18n.t(key, value),
  })
  Vue.use(Formulas)
  Vue.prototype.$tooltipplacement = 'bottom'
  Vue.component('OpOnlineForm', OpOnlineForm)
  Vue.component('OpPermissionOnlineForm', OpPermissionOnlineForm)
  Vue.component('OnlineForm', OnlineForm)
  Vue.prototype.$req = reqWebApi
  Vue.prototype.$form = {
    getActiveFormControlInst,
  }
  Vue.prototype.$customEvent = CustomEvent
  Vue.prototype.$ruleUtils = {
    checkValueExist,
    setRuleValueToForm,
    setRuleErrorMsg,
    removeAllRuleErrorMsg,
    checkCallbackRules,
    checkCompareRules,
    checkCallbackRequest,
  }
}

export default OpWebForm
