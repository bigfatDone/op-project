import ShopSelect from './src/pc/index.vue'
import MobileShopSelect from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
import { Loading } from 'element-ui'
ShopSelect.install = (Vue) => {
  // 引入element-ui的loading
  if (!Vue.prototype.$loading) {
    Vue.use(Loading.directive)
    Vue.prototype.$loading = Loading.service
  }
  console.log(isPCWidth())
  if (isPCWidth()) {
    Vue.component(ShopSelect.name, ShopSelect)
  } else {
    Vue.component(MobileShopSelect.name, MobileShopSelect)
  }
}

export default ShopSelect
