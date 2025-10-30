import Dialog from './src/pc/index.vue'
import Popup from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
import CreateVueFunc from '@/components/common/CreateFunc'

const OpIframeDialog = {}
OpIframeDialog.install = (Vue, opt = {}) => {
  if (isPCWidth()) {
    Vue.prototype.$createOpIframeDialog = CreateVueFunc(Dialog)
  } else {
    Vue.prototype.$createOpIframeDialog = CreateVueFunc(Popup)
  }
}
export default OpIframeDialog
