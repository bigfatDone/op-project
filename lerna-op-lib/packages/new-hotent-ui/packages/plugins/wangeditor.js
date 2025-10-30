const wangeditor = {}

wangeditor.install = function(Vue) {
  Vue.prototype.$WangEditor = require('wangeditor')
}

export default wangeditor
