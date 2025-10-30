import Font from './src/index.vue'

Font.install = function(Vue) {
  Vue.component(Font.name, Font)
}

export default Font
