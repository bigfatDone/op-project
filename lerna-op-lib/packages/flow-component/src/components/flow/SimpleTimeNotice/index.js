import PC from './index.vue'

const SimpleTimeNotice = {}
SimpleTimeNotice.install = Vue => {
  Vue.component(PC.name, PC)
}
export default SimpleTimeNotice
