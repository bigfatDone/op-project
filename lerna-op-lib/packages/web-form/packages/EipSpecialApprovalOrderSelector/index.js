import PC from './src/pc/index.vue'
import Mobile from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
const SpecialApprovalOrderSelector = {}
SpecialApprovalOrderSelector.install = function (Vue) {
  if (isPCWidth()) {
    Vue.component(PC.name, PC)
  } else {
    Vue.component(Mobile.name, Mobile)
  }
}

export default SpecialApprovalOrderSelector
