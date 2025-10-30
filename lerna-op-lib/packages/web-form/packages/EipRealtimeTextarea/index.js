import RealtimeTextarea from './src/index.vue'

RealtimeTextarea.install = function(Vue) {
  Vue.component(RealtimeTextarea.name, RealtimeTextarea)
}

export default RealtimeTextarea
