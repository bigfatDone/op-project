import Vue from 'vue'
import '@/libs/element-ui'
import AllComponent from './components'
import CompositionApi from '@vue/composition-api'
Vue.use(CompositionApi)
import App from './App.vue'

Vue.use(AllComponent, {
  appCode: 'TEST',
  subAppCode: 'TESTPC001',
  env: 'uat',
  mode: 'pc'
})
const app = new Vue({
  el: '#app',
  render: (h) => h(App)
})
export default app
