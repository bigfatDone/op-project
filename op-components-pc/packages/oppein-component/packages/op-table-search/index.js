import OpTableSearch from '../op-table/src/Search.vue'
import { changeComPrefix } from '@/helper/utils'
OpTableSearch.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(OpTableSearch.name, prefix)
  Vue.component(comName, OpTableSearch)
}

export default OpTableSearch
