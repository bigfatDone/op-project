import OpRoleSelector from './src/OpRoleSelector.vue'
import { changeComPrefix } from '@/helper/utils'
import opFormMap from '@/directive/form/index'
import '@/helper/array'
OpRoleSelector.install = (Vue, opt = {}) => {
  const { prefix } = opt
  Vue.use(opFormMap)
  const comName = changeComPrefix(OpRoleSelector.name, prefix)
  Vue.component(comName, OpRoleSelector)
}

export default OpRoleSelector
