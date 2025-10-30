/**
 * import AddCompany from './add.vue'
 * import CreateVueFunc from '@/components/form/CreateFunc'
 * export default CreateVueFunc(AddCompany)
 */

import Vue from 'vue'
export default function CreateVueFunc(component) {
  const Construtor = Vue.extend(component)
  const CreateFunc = options => {
    let instance = null
    const _params = {
      propsData: options,
    }
    instance = new Construtor(_params)

    instance.vm = instance.$mount()
    document.body.appendChild(instance.vm.$el)
    instance.vm.$on('close', () => {
      document.body.removeChild(instance.vm.$el)
      instance.vm.$destroy()
    })
    return new Promise(resolve => {
      instance.vm.$on('returnValue', val => {
        resolve(val)
      })
    })
  }
  return CreateFunc
}
