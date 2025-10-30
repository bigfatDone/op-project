import Qrcode from './src/index.vue'

Qrcode.install = function(Vue) {
  Vue.component(Qrcode.name, Qrcode)
}

export default Qrcode
