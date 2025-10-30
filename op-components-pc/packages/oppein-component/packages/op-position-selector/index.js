import OpPositionSelector from './src/OpPositionSelector.vue'
import { changeComPrefix } from '@/helper/utils'
import OpOrgsTree from '~pkg/op-orgs-tree'
import opFormMap from '@/directive/form/index'
import '@/helper/array'
OpPositionSelector.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(OpPositionSelector.name, prefix)
  Vue.use(OpOrgsTree)
  Vue.use(opFormMap)
  Vue.component(comName, OpPositionSelector)
}

export default OpPositionSelector
