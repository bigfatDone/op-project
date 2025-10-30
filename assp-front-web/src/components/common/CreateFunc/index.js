/**
 * import AddCompany from './add.vue'
 * import CreateVueFunc from '@/components/common/CreateFunc'
 * export default CreateVueFunc(AddCompany)
 */

import Vue from "vue";
export default function CreateVueFunc(component, opts = {}) {
  const Construtor = Vue.extend(component);
  const { router, store } = opts;
  const CreateFunc = options => {
    let instance = null;
    const _params = {
      propsData: options
    };
    if (router) {
      _params.router = router;
    }
    if (store) {
      _params.store = store;
    }
    instance = new Construtor(_params);
    instance.vm = instance.$mount();
    document.body.appendChild(instance.vm.$el);
    instance.vm.$on("close", () => {
      document.body.removeChild(instance.vm.$el);
      instance.vm.$destroy();
    });
    return new Promise(resolve => {
      instance.vm.$on("returnValue", val => {
        resolve(val);
      });
    });
  };
  return CreateFunc;
}
