import OpTableHeaderConfig from '../op-table/src/HeaderConfig.vue'
import { changeComPrefix } from '@/helper/utils'
OpTableHeaderConfig.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(OpTableHeaderConfig.name, prefix)
  Vue.component(comName, OpTableHeaderConfig)
}

export default OpTableHeaderConfig
