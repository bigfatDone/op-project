import OpColumn from '../op-table/src/Column.vue'
import { changeComPrefix } from '@/helper/utils'
OpColumn.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(OpColumn.name, prefix)
  Vue.component(comName, OpColumn)
}

export default OpColumn
