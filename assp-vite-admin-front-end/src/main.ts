import ElementPlus from 'element-plus'
import 'virtual:uno.css'
import { setupVab } from '~/library'
import App from './App.vue'
import { setupI18n } from '/@/i18n'
import opUploadPlugin from '/@/plugins/opUploadPlugin'
import '/@/plugins/statistics'
import { setupRouter } from '/@/router'
import { setupStore } from '/@/store'
import '/@/utils/https'

import eventBus from 'vue3-eventbus'
import WujieVue from 'wujie-vue3'
import { WuJieInit } from '/@/plugins/WuJieInit'

import '@oppein/feishu-component/dist/style.css'
import '@oppein/vue-component-plus/dist/style.css'
import 'element-plus/dist/index.css'

const app = createApp(App)

setupVab(app)
setupI18n(app)
setupStore(app)
app.use(ElementPlus)
app.use(WujieVue)
app.use(opUploadPlugin)
app.config.globalProperties.$eventBus = eventBus
setupRouter(app)
app.mount('#app').$nextTick(() => {
  WuJieInit(app)
})
