import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import { store } from './store'
import vant from 'vant'
import '../src/libs/statistics.js'
import '../src/icons/index'
import { initServices } from '@oppein-component-plus/services'
import { SUB_APP_CODE } from './constant/system.js'

initServices(import.meta.env.VITE_ENV, SUB_APP_CODE)

import 'virtual:windi.css'
import 'vant/lib/index.css'
// import '../src/libs/keyueSdk.js'

const app = createApp(App)
app.use(store)
app.use(router)
app.use(vant)
app.mount('#app')
