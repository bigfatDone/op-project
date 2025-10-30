import PaginationLayout from './src/index.vue'

PaginationLayout.install = function(Vue) {
  Vue.component(PaginationLayout.name, PaginationLayout)
}

export default PaginationLayout
