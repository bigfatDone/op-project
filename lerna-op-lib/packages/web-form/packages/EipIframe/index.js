import Iframe from './src/index.vue'

Iframe.install = function (Vue) {
  Vue.component(Iframe.name, Iframe)
}

export default Iframe
