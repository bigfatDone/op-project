import Date from './src/index.vue'

Date.install = function(Vue) {
  Vue.component(Date.name, Date)
}

export default Date
