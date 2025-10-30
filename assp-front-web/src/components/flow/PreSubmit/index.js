import Vue from "vue";
import Dialog from "./dialog.vue";
const PreSubmitConstrutor = Vue.extend(Dialog);
import i18n from "@/lang/index.js";
let instance = null;

export const PreSubmitFunc = options => {
  instance = new PreSubmitConstrutor({
    propsData: options,
    i18n,
  });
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

const PreSubmit = {}
PreSubmit.install = (Vue) => {
  Vue.prototype.$preSubmit = PreSubmitFunc
}

export default PreSubmit;
