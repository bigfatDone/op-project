// import '@/plugins/compositionApi'
import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import i18n from '@/locale/index.js'
// libs import
import OpOnlineForm, { addFormValidateJs } from '@oppein/op-web-form'
import '@/libs/op-ui'
import '@/libs/xlsx'
// css
import '@oppein/op-flow-component/lib/op-flow-component.css'
import '@oppein/op-web-form/lib/op-web-form.css'
import '@oppein/bpmn-component/lib/op-bpmn-component.css'
import '@/libs/tailwindcss/tailwind.css'
import '@/styles/index.scss' // global css
import 'animate.css' // 动画 css

import '@/libs/element-ui/index'
// bpmn
import OpBpmnComponent from '@oppein/bpmn-component'
import interceptorResponseConfig from './services/interceptors/response-handle-newsso'

Vue.use(OpBpmnComponent, {
  env: process.env.VUE_APP_ENV,
  baseURL: process.env.VUE_APP_API_GATEWAY,
  appCode: process.env.VUE_APP_APP_CODE,
  subAppCode: process.env.VUE_APP_SUB_APP_CODE,
  interceptorRequestConfig: (config) => config,
  interceptorResponseConfig: interceptorResponseConfig[0],
  token: getToken(),
})

import '@/plugins/statistics'
import opUpload from './libs/op-upload/index'
import '@/filters/date'
import '@/assets/css/icon/iconfont.css'
// libs
Vue.use(opUpload)
Vue.use(OpOnlineForm, { store, subAppCode: process.env.VUE_APP_SUB_APP_CODE, env: process.env.VUE_APP_ENV })
// 阻止默认submit
document.addEventListener('submit', (e) => {
  e.preventDefault()
})
import opFlowComponent from '@oppein/op-flow-component'
Vue.use(opFlowComponent, { env: process.env.VUE_APP_ENV })
// directive
import tableAdaptive from '@/directive/el-table/index'
import DragDialog from '@/directive/el-drag-dialog'
import OpPermission from '@/directive/op-permission'
Vue.use(tableAdaptive)
Vue.use(DragDialog)
Vue.use(OpPermission)
import './icons/index'
import { getToken } from '@/services/utils'
import HtInput from '@/libs/hotent-ui/packages/HtInput.vue'
Vue.component('HtInput', HtInput)
Vue.config.productionTip = false
const app = new Vue({
  router,
  store,
  i18n,
  render: (h) => h(App),
}).$mount('#app')
addFormValidateJs(app)
app && app.$validator && app.$validator.localize('zh-CN')
export default app
