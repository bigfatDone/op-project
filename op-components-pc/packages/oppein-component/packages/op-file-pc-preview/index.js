import OpFilePCPreview from './src/index.vue'
import { changeComPrefix } from '@/helper/utils'
OpFilePCPreview.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(OpFilePCPreview.name, prefix)
  Vue.component(comName, OpFilePCPreview)
}

export default OpFilePCPreview
