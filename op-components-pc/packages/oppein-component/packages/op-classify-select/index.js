import ClassifySelect from './src/pc/index.vue'
import MobileClassifySelect from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
import { Loading } from 'element-ui'
ClassifySelect.install = (Vue) => {
  // 引入element-ui的loading
  if (!Vue.prototype.$loading) {
    Vue.use(Loading.directive)
    Vue.prototype.$loading = Loading.service
  }
  if (isPCWidth()) {
    Vue.component(ClassifySelect.name, ClassifySelect)
  } else {
    Vue.component(MobileClassifySelect.name, MobileClassifySelect)
  }
}

export default ClassifySelect
