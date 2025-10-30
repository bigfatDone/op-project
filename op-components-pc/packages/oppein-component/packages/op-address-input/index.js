import AddressInput from './src/pc/index.vue'
// import MobileAddressInput from './src/mobile/index.vue';
// import { isPCWidth } from '@/helper/env';
import { changeComPrefix } from '@/helper/utils'
AddressInput.install = (Vue, opt = {}) => {
  const { prefix } = opt
  const comName = changeComPrefix(AddressInput.name, prefix)
  // if (isPCWidth()) {
  Vue.component(comName, AddressInput)
  // } else {
  //     Vue.component(comName, MobileAddressInput);
  // }
}

export default AddressInput
