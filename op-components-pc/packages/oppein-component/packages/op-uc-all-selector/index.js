import OpUcAllSelector from './src/pc/selector.vue'
import { changeComPrefix } from '@/helper/utils'
OpUcAllSelector.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(OpUcAllSelector.name, prefix)
  Vue.component(comName, OpUcAllSelector)
}

export default OpUcAllSelector
