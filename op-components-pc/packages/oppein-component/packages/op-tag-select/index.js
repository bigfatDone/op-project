import TagSelect from './src/index.vue'
import { changeComPrefix } from '@/helper/utils'
TagSelect.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(TagSelect.name, prefix)
  Vue.component(comName, TagSelect)
}
export default TagSelect
