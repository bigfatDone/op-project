import DepartmentSelector from './src/index.vue'

DepartmentSelector.install = function (Vue) {
  Vue.component(DepartmentSelector.name, DepartmentSelector)
}

export default DepartmentSelector
