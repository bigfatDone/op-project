import ChannelSelect from './src/pc/index.vue'
import MobileChannelSelect from './src/mobile/index.vue'
import { isPCWidth } from '@/helper/env'
import { Loading } from 'element-ui'
ChannelSelect.install = (Vue) => {
  if (isPCWidth()) {
    Vue.component(ChannelSelect.name, ChannelSelect)
  } else {
    Vue.component(MobileChannelSelect.name, MobileChannelSelect)
  }
}

export default ChannelSelect
