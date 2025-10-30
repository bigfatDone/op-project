import { OssUpload } from "@oppein-lib/op-upload";
import { getCookie } from "@/helper/cookieExpand";
const install = Vue => {
  const upload = new OssUpload({
    baseURL: window.apiageway,
    appCode: "ASSP",
    subAppCode: "ASSPPC001",
    token: getCookie("Oauth2-AccessToken")
  });
  Vue.prototype.$upload = upload;
};

export default {
  install
};
