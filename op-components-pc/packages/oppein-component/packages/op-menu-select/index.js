import MenuSelect from './src/index.vue'
import { changeComPrefix } from '@/helper/utils'
MenuSelect.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(MenuSelect.name, prefix)
  Vue.component(comName, MenuSelect)
}

export default MenuSelect
