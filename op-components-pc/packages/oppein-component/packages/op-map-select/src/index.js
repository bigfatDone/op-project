import Vue from 'vue'
import DialogMap from './DialogMap.vue'
const DialogMapConstrutor = Vue.extend(DialogMap)
let instance = null

const DialogMapFnc = (options) => {
  instance = new DialogMapConstrutor({
    propsData: options
  })
  instance.vm = instance.$mount()
  document.body.appendChild(instance.vm.$el)
  const amapResultDom = document.querySelector('.amap-sug-result')
  instance.vm.$on('close', () => {
    document.body.removeChild(instance.vm.$el)
    if (amapResultDom) {
      document.body.removeChild(amapResultDom)
    }
    instance.vm.$destroy()
  })
  return new Promise((resolve) => {
    instance.vm.$on('submit', (val) => {
      resolve(val)
    })
  })
}

export { DialogMap }
export default DialogMapFnc
