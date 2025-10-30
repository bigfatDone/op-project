import Map from './src/index.vue'

Map.install = function(Vue) {
  Vue.component(Map.name, Map)
}

export default Map
