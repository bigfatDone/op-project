import DirectoryTree from './src/index.vue'
import { changeComPrefix } from '@/helper/utils'
DirectoryTree.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(DirectoryTree.name, prefix)
  Vue.component(comName, DirectoryTree)
}

export default DirectoryTree
