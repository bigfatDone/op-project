import OpOrgRightSelect from './src/index.vue'
import { changeComPrefix } from '@/helper/utils'
import opFormMap from '@/directive/form/index'
import OpMarketLineSelect from '../op-market-line-select'
import '@/helper/array'
OpOrgRightSelect.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(OpOrgRightSelect.name, prefix)
  Vue.component(comName, OpOrgRightSelect)
  Vue.use(OpMarketLineSelect)
  Vue.use(opFormMap)
}

export default OpOrgRightSelect
