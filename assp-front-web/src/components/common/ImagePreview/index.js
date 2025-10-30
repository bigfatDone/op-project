import Vue from "vue";
// import ImagePreview from "./preview.vue";
import { OpFilePcPreview } from "@oppein/oppein-component";
const ImagePreviewConstrutor = Vue.extend(OpFilePcPreview);
let instance = null;

const ImagePreviewFnc = options => {
  let instance = null;
  instance = new ImagePreviewConstrutor({
    propsData: {
      onClose: () => {
        document.body.removeChild(instance.vm.$el);
        instance.vm.$destroy();
      },
      ...options
    }
  });
  instance.vm = instance.$mount();
  document.body.appendChild(instance.vm.$el);
  instance.vm.$on("close", () => {
    document.body.removeChild(instance.vm.$el);
    instance.vm.$destroy();
  });
  return instance.vm;
};

export default ImagePreviewFnc;
