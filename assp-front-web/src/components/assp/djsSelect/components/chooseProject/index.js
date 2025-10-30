import Vue from "vue";
import chooseProject from "./dialog.vue";
const ProjectConstrutor = Vue.extend(chooseProject);
let instance = null;

const OnChooseProject = options => {
  instance = new ProjectConstrutor({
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

export default OnChooseProject;
