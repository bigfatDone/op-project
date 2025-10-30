import { OssUpload } from "@oppein-lib/op-upload";
import { getToken } from "../helper/url";
const install = Vue => {
  const upload = new OssUpload({
    baseURL: window.apiageway,
    appCode: "ASSP",
    subAppCode: "ASSPPC001",
    token: getToken()
  });
  Vue.prototype.$upload = upload;
};

export default {
  install
};
