import ImagePreview from './src/index.vue'
import './asset/css/viewer.css'
import { changeComPrefix } from '@/helper/utils'
ImagePreview.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(ImagePreview.name, prefix)
  Vue.component(comName, ImagePreview)
}

export default ImagePreview
