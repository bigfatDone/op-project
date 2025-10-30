import Vue from 'vue'
import App from './App.vue'
import router from './router'
import Vuex from 'vuex'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import '@/assets/css/element-custom.scss'
import '@oppein/op-web-form/lib/op-web-form.css'
// import FlowComponent from '../lib/op-flow-component.umd'
// import '../lib/op-flow-component.css'
import FlowComponent from '@/components/index'
import OpUI from '@oppein/oppein-component'
import '@oppein/oppein-component/dist/oppein-component.css'
import OpOnlineForm, { addFormValidateJs, i18n } from '@oppein/op-web-form'
import baseUrlInst from '@/request/baseURL'
import VueClipboard from 'vue-clipboard2'
baseUrlInst.init(process.env.VUE_APP_ENV)
Vue.use(Vuex)
const store = new Vuex.Store()

Vue.use(VueClipboard)
Vue.use(FlowComponent, { env: process.env.VUE_APP_ENV })
Vue.use(OpOnlineForm, {
  store,
  subAppCode: 'TESTH5001',
  env: process.env.VUE_APP_ENV,
})
Vue.use(OpUI, {
  env: process.env.VUE_APP_ENV, // uat，ver，pro 三个环境
  appCode: 'PUMA', // 应用码
  subAppCode: 'PUMAPC001', // 子应用码
})
Vue.use(ElementUI, {
  size: 'small',
})
const app = new Vue({
  store,
  router,
  i18n,
  render: h => h(App),
}).$mount('#root')
addFormValidateJs(app)
export default app
