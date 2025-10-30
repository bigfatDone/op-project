import BrandCategorySelect from './src/pc/index.vue'
import MobileBrandCategorySelect from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
BrandCategorySelect.install = (Vue) => {
  // 引入element-ui的loading
  if (isPCWidth()) {
    Vue.component(BrandCategorySelect.name, BrandCategorySelect)
  } else {
    Vue.component(MobileBrandCategorySelect.name, MobileBrandCategorySelect)
  }
}

export default BrandCategorySelect
