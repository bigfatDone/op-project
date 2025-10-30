import OpTable from './src/Table.vue'
import TableHeight from '@/directive/el-table/index'
import { changeComPrefix } from '@/helper/utils'
OpTable.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(OpTable.name, prefix)
  Vue.component(comName, OpTable)
  Vue.use(TableHeight)
}

export default OpTable
