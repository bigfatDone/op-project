import OpTransitionWrap from './src/wrap.vue'
import { changeComPrefix } from '@/helper/utils'
OpTransitionWrap.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(OpTransitionWrap.name, prefix)
  Vue.component(comName, OpTransitionWrap)
}

export default OpTransitionWrap
