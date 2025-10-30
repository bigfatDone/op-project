import FileUpload from './src/pc/index.vue'
import MobileFileUpload from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
import { Loading } from 'element-ui'
import { changeComPrefix } from '@/helper/utils'
FileUpload.install = (Vue, opt = {}) => {
  const { prefix } = opt
  // 引入element-ui的loading
  if (!Vue.prototype.$loading) {
    Vue.use(Loading.directive)
    Vue.prototype.$loading = Loading.service
  }
  const comName = changeComPrefix(FileUpload.name, prefix)
  if (isPCWidth()) {
    Vue.component(comName, FileUpload)
  } else {
    Vue.component(comName, MobileFileUpload)
  }
}

export default FileUpload
