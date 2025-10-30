import RealtimeInput from './src/index.vue'

RealtimeInput.install = function(Vue) {
  Vue.component(RealtimeInput.name, RealtimeInput)
}

export default RealtimeInput
