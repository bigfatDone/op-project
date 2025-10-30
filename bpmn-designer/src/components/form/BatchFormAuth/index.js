import Dialog from './dialog.vue'
import Vue from 'vue'
const DialogConstrutor = Vue.extend(Dialog);
let instance = null;

const BatchFormDialog = options => {
  instance = new DialogConstrutor({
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

export default BatchFormDialog;
