import Vue from 'vue'
import './theme.scss'
import i18n from '@/locale/index.js'
import ElementUi from 'element-ui'

// TODO: 增加18in
Vue.use(ElementUi, {
  i18n: (key, value) => i18n.t(key, value),
  size: 'mini',
})
