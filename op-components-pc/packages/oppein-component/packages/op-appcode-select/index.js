import PcAppCodeSelect from './src/pc/index.vue'
import MobileAppCodeSelect from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
const AppCodeSelect = {}
AppCodeSelect.install = (Vue) => {
  if (isPCWidth()) {
    Vue.component(PcAppCodeSelect.name, PcAppCodeSelect)
  } else {
    Vue.component(MobileAppCodeSelect.name, MobileAppCodeSelect)
  }
}
export default AppCodeSelect
