import RegionSelect from './src/pc/index.vue'
import MobileRegionSelect from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
import { changeComPrefix } from '@/helper/utils'
RegionSelect.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(RegionSelect.name, prefix)
  if (isPCWidth()) {
    Vue.component(comName, RegionSelect)
  } else {
    Vue.component(comName, MobileRegionSelect)
  }
}

export default RegionSelect
