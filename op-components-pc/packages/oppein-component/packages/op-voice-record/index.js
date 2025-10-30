import PcComponent from './src/pc/index.vue'
import MobileComponent from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
const Component = {}
Component.install = (Vue) => {
  // TODO: 暂时只开发移动端
  if (isPCWidth()) {
    Vue.component(MobileComponent.name, PcComponent)
  } else {
    Vue.component(MobileComponent.name, MobileComponent)
  }
}
export default Component
