import Selector from './src/pc/index.vue'
import MobileSelector from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
import { Loading } from 'element-ui'
Selector.install = (Vue) => {
  if (isPCWidth()) {
    Vue.component(Selector.name, Selector)
  } else {
    Vue.component(MobileSelector.name, MobileSelector)
  }
}

export default Selector
