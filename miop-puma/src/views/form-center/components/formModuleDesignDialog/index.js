import Vue from 'vue'
import i18n from '@/locale/index.js'
import FormModuleDesigner from './FormModuleDesigner'
import store from '@/store'
import router from '@/router'
const Construtor = Vue.extend(FormModuleDesigner)
const CreateFunc = (options) => {
  const instance = new Construtor({
    propsData: options,
    store,
    router,
    i18n,
  })
  instance.vm = instance.$mount()
  document.body.appendChild(instance.vm.$el)
  instance.vm.$on('close', () => {
    document.body.removeChild(instance.vm.$el)
    instance.vm.$destroy()
  })
  return new Promise((resolve) => {
    instance.vm.$on('returnValue', (val) => {
      resolve(val)
    })
  })
}
export default CreateFunc
