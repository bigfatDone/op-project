const OpFormMap = {}

const install = function (Vue) {
  Vue.directive('form', {
    bind: function (el, binding, vnode) {
      const inst = vnode.context
      if (inst && !inst.hasOwnProperty('watchMap')) {
        inst['watchMap'] = new Map()
      }
    }
  })
}

if (window.Vue) {
  window['op-form-map'] = OpFormMap
  Vue.use(install); // eslint-disable-line
}

OpFormMap.install = install
export default OpFormMap
