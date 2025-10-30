import permission from './permission'

const install = function (Vue) {
  Vue.directive('op-permission', permission)
}

if (window.Vue) {
  window['op-permission'] = permission
  Vue.use(install); // eslint-disable-line
}

permission.install = install
export default permission
