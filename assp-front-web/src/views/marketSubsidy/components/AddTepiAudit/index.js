import Vue from "vue";
import Dialog from "./dialog.vue";
const DialogGetConstrutor = Vue.extend(Dialog);
let instance = null;

const DialogGetFnc = options => {
  instance = new DialogGetConstrutor({
    propsData: options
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

export default DialogGetFnc;
