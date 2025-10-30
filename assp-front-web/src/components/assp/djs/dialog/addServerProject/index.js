import Vue from "vue";
import djsInfoGet from "./dialog.vue";
const DjsInfoGetConstrutor = Vue.extend(djsInfoGet);
let instance = null;

const DjsInfoGetFnc = options => {
  instance = new DjsInfoGetConstrutor({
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

export default DjsInfoGetFnc;
