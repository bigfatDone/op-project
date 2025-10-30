import Selector from './src/index.vue'
import OpOrgsTree from '~pkg/op-orgs-tree'
import { changeComPrefix } from '@/helper/utils'
import opFormMap from '@/directive/form/index'
import '@/helper/array'
Selector.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(Selector.name, prefix)
  Vue.use(OpOrgsTree)
  Vue.component(comName, Selector)
  Vue.use(opFormMap)
}

export default Selector
