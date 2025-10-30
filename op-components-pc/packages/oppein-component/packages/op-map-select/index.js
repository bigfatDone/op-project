import DialogMapFnc, { DialogMap } from './src/index.js'
import { changeComPrefix } from '@/helper/utils'

DialogMap.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(DialogMap.name, prefix)
  Vue.component(comName, DialogMap)
  Vue.prototype.$mapSelect = DialogMapFnc
}
export { DialogMapFnc }
export default DialogMap
