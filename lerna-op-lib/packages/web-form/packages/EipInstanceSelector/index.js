import InstanceSelector from './src/index.vue'

InstanceSelector.install = function(Vue) {
  Vue.component(InstanceSelector.name, InstanceSelector)
}

export default InstanceSelector
