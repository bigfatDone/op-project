import Viewer from './src/index.vue'

Viewer.install = function(Vue) {
  Vue.component(Viewer.name, Viewer)
}

export default Viewer
