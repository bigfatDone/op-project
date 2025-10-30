import TemplatePreview from './src/TemplatePreview.vue'

TemplatePreview.install = function(Vue) {
  Vue.component(TemplatePreview.name, TemplatePreview)
}

export default TemplatePreview
