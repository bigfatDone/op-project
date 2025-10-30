import PC from './pc.vue'
import Mobile from './mobile.vue'
import { isPCWidth } from '@/helper/env'
const ProcessEsList = {}
ProcessEsList.install = Vue => {
  if (isPCWidth()) {
    Vue.component(PC.name, PC)
  } else {
    Vue.component(Mobile.name, Mobile)
  }
}
export default ProcessEsList
