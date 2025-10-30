import Vue from "vue";
import {
  RequestServer,
  OpImagePreview,
  OpFileUpload,
  OpIcons,
  OpUserSelector,
  OpIframeDialog,
  opVoiceRecord,
  OpOuterLogin,
  OpRegionSelect
} from "@oppein/oppein-component";
import "@oppein/oppein-component/dist/oppein-component.css";
const { baseUrlInst, initAppCode } = RequestServer;
baseUrlInst.init(process.env.VUE_APP_ENV);
initAppCode("ASSPAP002");
window.$OP_COMPONENT_MODE = "mobile";
Vue.use(OpIcons);
Vue.use(OpImagePreview);
Vue.use(OpFileUpload);
Vue.use(OpUserSelector);
Vue.use(OpIframeDialog);
Vue.use(opVoiceRecord);
Vue.use(OpOuterLogin);
Vue.use(OpRegionSelect);
// 这里要找一下cookie,如果出现两个Oauth2-AccessToken,就是有问题，这时删掉一个就行了,但是要保留其他的cookie
function delErrorCookie() {
  const cookies = document.cookie.split(";");
  // 如果有两个Oauth2-AccessToken，就删除一个
  const findCookie = cookies.filter(item => {
    return item.indexOf("Oauth2-AccessToken") > -1;
  });
  if (findCookie.length > 1) {
    findCookie.forEach((item, index) => {
      if (item.indexOf("Oauth2-AccessToken") > -1) {
        // 删除这个cookie，保留其他cookies
        document.cookie = item + ";expires=Thu, 01 Jan 1970 00:00:00 GMT";
      }
    });
  }
}

delErrorCookie();
