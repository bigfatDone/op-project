import OpOrgsTreeMobile from './src/mobile/OpOrgsTree.vue'
import OpOrgsTreePC from './src/pc/OpOrgsTree.vue'
import { isPCWidth } from '../../src/helper/env'
import { changeComPrefix } from '@/helper/utils'

let OpOrgsTree = {}
OpOrgsTree.install = (Vue, opt = {}) => {
  let component = isPCWidth() ? OpOrgsTreePC : OpOrgsTreeMobile
  Vue.component(component.name, component)
}
export default OpOrgsTree
