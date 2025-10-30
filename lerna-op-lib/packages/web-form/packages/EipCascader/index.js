import Mobile from './src/mobile/index.vue'
import PC from './src/pc/index.vue'
import { isPCWidth } from '@/helper/env'
const Cascader = {}

Cascader.install = function (Vue) {
  if (isPCWidth()) {
    Vue.component(PC.name, PC)
  } else {
    Vue.component(Mobile.name, Mobile)
  }
}

const EipCascaderComp = () => {
  return isPCWidth() ? PC : Mobile
}

export { EipCascaderComp }

export default Cascader
