import { initServices } from '@oppein-component-plus/services'
import ElementPlus from 'element-plus'
import 'virtual:uno.css'
import { setupVab } from '~/library'
import App from './App.vue'
import { setupI18n } from '/@/i18n'
import { setupRouter } from '/@/router'
import { setupStore } from '/@/store'

import '@oppein/vue-component-plus/dist/style.css'
import 'element-plus/dist/index.css'
import WujieVue from 'wujie-vue3'
import { WuJieInit } from '/@/plugins/WuJieInit'

initServices('uat', 'ASSPPC001')

const app = createApp(App)

setupVab(app)
setupI18n(app)
setupStore(app)
app.use(ElementPlus)
app.use(WujieVue)
setupRouter(app)
app.mount('#app').$nextTick(() => {
  WuJieInit(app)
  // 父子组件通信注册路由事件
  // setWuJieEventBus(router)
})
