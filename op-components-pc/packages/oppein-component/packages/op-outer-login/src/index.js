import Vue from 'vue'
import OuterLogin from './Popup.vue'
const PopupConstructor = Vue.extend(OuterLogin)
import { getOuterToken } from '@/hooks/useExternalUser'
let instance = null

const OuterLoginFunc = (options) => {
  // 如果有token直接返回
  if (getOuterToken()) {
    return Promise.resolve({
      status: true,
      token: getOuterToken()
    })
  }

  instance = new PopupConstructor({
    propsData: options
  })
  instance.vm = instance.$mount()
  document.body.appendChild(instance.vm.$el)
  instance.vm.$on('close', () => {
    document.body.removeChild(instance.vm.$el)
    instance.vm.$destroy()
  })
  return new Promise((resolve) => {
    instance.vm.$on('submit', (val) => {
      resolve(val)
    })
  })
}

export { OuterLogin }
export default OuterLoginFunc
