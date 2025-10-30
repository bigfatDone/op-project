import Vue from "vue";
import marketClassify from "./dialog.vue";
const MarketClassifyConstrutor = Vue.extend(marketClassify);
let instance = null;

const AddMarketClassify = options => {
  instance = new MarketClassifyConstrutor({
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

export default AddMarketClassify;
