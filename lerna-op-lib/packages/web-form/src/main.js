import Vue from 'vue'
import vueCompositionApi from '@vue/composition-api'
import App from './App.vue'
import Vuex from 'vuex'
import router from './router'
import '@/assets/icon/iconfont.css'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import '@/assets/css/element-custom.scss'
import i18n from '@/lang/index.js'
import OpOnlineForm, { addFormValidateJs } from '@/components/index'
import OpUI from '@oppein/oppein-component'
import '@oppein/oppein-component/dist/oppein-component.css'
import XLSX from './libs/xlsx'

Vue.use(vueCompositionApi)
Vue.use(ElementUI, {
  i18n: (key, value) => i18n.t(key, value),
  size: 'small',
})
Vue.use(Vuex)
const store = new Vuex.Store()
Vue.use(OpOnlineForm, {
  store,
  subAppCode: 'TESTH5001',
  env: process.env.VUE_APP_ENV,
})
Vue.use(XLSX)
Vue.use(OpUI, {
  env: process.env.VUE_APP_ENV, // uat，ver，pro 三个环境
  appCode: 'PUMA', // 应用码
  subAppCode: 'PUMAPC001', // 子应用码
})
Vue.prototype.$store = store
const app = new Vue({
  store,
  router,
  i18n,
  render: h => h(App),
}).$mount('#root')
addFormValidateJs(app)

// 日期控件格式化
// moment.locale('zh-cn');
