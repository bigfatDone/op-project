import PC from './src/pc/index.vue'
import Mobile from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
const EipDialog = {}
EipDialog.install = function(Vue) {
  if (isPCWidth()) {
    Vue.component(PC.name, PC)
  } else {
    Vue.component(Mobile.name, Mobile)
  }
}

const EipDialogComp = () => {
  return isPCWidth() ? PC : Mobile
}

export { EipDialogComp }
export default EipDialog
