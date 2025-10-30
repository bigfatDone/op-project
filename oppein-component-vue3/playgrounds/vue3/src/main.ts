import { createApp } from 'vue'
import 'virtual:uno.css'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import { initServices } from '@oppein-component-plus/services'
import VueSidebarMenu from 'vue-sidebar-menu'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'dayjs/locale/zh-cn'
import 'vue-sidebar-menu/dist/vue-sidebar-menu.css'
import router from './router'
import App from './App.vue'
import './styles/var.scss'
import './style.css'

initServices('uat', 'ASSPPC001')
const app = createApp(App)
app.use(VueSidebarMenu)
app.use(ElementPlus, {
  locale: zhCn,
})
app.use(router)
app.mount('#app')
