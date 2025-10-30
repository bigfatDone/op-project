import MarketSelect from './src/pc/index.vue'
import MobileMarketSelect from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
import { Loading } from 'element-ui'
MarketSelect.install = (Vue) => {
  // 引入element-ui的loading
  if (!Vue.prototype.$loading) {
    Vue.use(Loading.directive)
    Vue.prototype.$loading = Loading.service
  }
  if (isPCWidth()) {
    Vue.component(MarketSelect.name, MarketSelect)
  } else {
    Vue.component(MobileMarketSelect.name, MobileMarketSelect)
  }
}

export default MarketSelect
