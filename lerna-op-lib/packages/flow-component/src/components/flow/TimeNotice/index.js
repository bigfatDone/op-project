import PC from './pc.vue'
// import Mobile from './mobile.vue'

const TimeNotice = {}
TimeNotice.install = Vue => {
  // const clientWidth = document.body.clientWidth
  // if (clientWidth > 500) {
  // Vue.component(PC.name, PC)
  // } else {
  //   Vue.component(Mobile.name, Mobile)
  // }
  Vue.component(PC.name, PC)
}
export default TimeNotice
