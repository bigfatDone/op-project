import OpUserSelector from './src/OpUserSelector.vue'
import OpOrgsTree from '~pkg/op-orgs-tree'
import { changeComPrefix } from '@/helper/utils'
import opFormMap from '@/directive/form/index'
import '@/helper/array'
OpUserSelector.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(OpUserSelector.name, prefix)
  Vue.use(OpOrgsTree)
  Vue.component(comName, OpUserSelector)
  Vue.use(opFormMap)
}

export default OpUserSelector
