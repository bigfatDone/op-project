import Autocomplete from './src/index.vue'

Autocomplete.install = function(Vue) {
  Vue.component(Autocomplete.name, Autocomplete)
}

export default Autocomplete
