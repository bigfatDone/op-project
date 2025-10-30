import Vue from 'vue'
import '@/libs/element-ui'
import AllComponent from './components'
import router from './router'
// import OpDirectoryTree from "../packages/op-directory-tree/index"
// import  { baseUrlInst,initAppCode } from "../packages/request-server/index"
import App from './App.vue'

// baseUrlInst.init('uat')
// initAppCode('ASSPPC003')
// Vue.use(OpDirectoryTree)
Vue.use(AllComponent, {
  appCode: 'ASSP',
  subAppCode: 'ASSPPC003',
  env: 'uat',
  mode: 'pc'
})
const app = new Vue({
  el: '#app',
  router,
  render: (h) => h(App)
})
export default app
