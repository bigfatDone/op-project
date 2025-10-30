import Vue from 'vue'
import App from './App'
import store from '@/store'
// 引入插件
import '@/libs'

Vue.config.productionTip = false

App.mpType = 'app'

const app = new Vue({
  store,
  ...App
})
app.$mount()
