import Vue from "vue";
import icon from "./dialog.vue";
const IconConstrutor = Vue.extend(icon);
let instance = null;

const AddIcon = options => {
  instance = new IconConstrutor({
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

export default AddIcon;
