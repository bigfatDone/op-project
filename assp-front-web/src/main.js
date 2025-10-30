// import "@babel/polyfill";
import "@/sso";
import Vue from "vue";
import App from "./App.vue";
import store from "./store";
import router from "./router/index";
import Print from "vue-print-nb"; //打印插件
import i18n from "@/lang/index.js";
import moment from "moment"; //日期格式化插件
import VueUeditorWrap from "vue-ueditor-wrap"; //引入富文本组件
import * as echarts from "echarts";
import "@/statistics.js";
import "@/directive.js";
import req from "@/request.js";
import axios from "axios";
import XLSX from "./libs/xlsx";
import { hasChangeUser } from "@/helper/cookieExpand";
import VueClipboard from "vue-clipboard2";
// Element-ui
import ElementUI from "element-ui";
// hotent-ui
// import HotentUi from "@third-part/hotent-ui";
import HtSubmitButton from "@/components/common/HtSubmitButton.vue";
import HtDeleteButton from "@/components/common/HtDeleteButton.vue";
import deepmerge from "deepmerge";
import validate from "@/validate.js";
import dict from "@/lang/dict.js";
import AFTableColumn from "af-table-column";
import Formulas from "@/formulas.js";
import CurrentUser from "@/currentUser.js";
import StartSpecialReport from "@/views/marketSubsidy/components/StartSpecialReport";

// bpm-designer
import OpBpmnComponent from "@oppein/bpmn-component";
// 审批流
import opFlowComponent from "@oppein/op-flow-component";
import OpOnlineForm from "@oppein/op-web-form";
import pumaComponentEs from "@oppein/miop-puma";
import PreSubmit from "./components/flow/PreSubmit/index";
import { initOppeinErrorCollect } from "@/plugins/errorCollect";

// css
import "@/libs/op-component-ui.js";
import "@oppein/bpmn-component/lib/op-bpmn-component.css";
import "@/assets/icon/iconfont.css";
// import "@third-part/hotent-ui/lib/hotent-ui.css";
import "bpmn-js/dist/assets/diagram-js.css";
import "bpmn-js/dist/assets/bpmn-font/css/bpmn.css";
import "bpmn-js/dist/assets/bpmn-font/css/bpmn-codes.css";
import "@oppein/op-web-form/lib/op-web-form.css";
import "@oppein/op-flow-component/lib/op-flow-component.css";
import "@oppein/miop-puma/lib/style.css";
import "../theme/index.css";
import "element-ui/lib/theme-chalk/index.css";
import "@/assets/css/element-custom.scss";

import _ from "lodash";
// import { initSdk } from "./libs/keyueSdk";
// initSdk(getOauth2AccessToken());

Vue.use(opFlowComponent, { env: process.env.VUE_APP_ENV });
// libs
import opUpload from "./libs/op-upload/index";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
Vue.use(opUpload);

//刷新页面时判断是否已经切换用户
if (sessionStorage.getItem("hasChangeUser")) {
  sessionStorage.removeItem("hasChangeUser");
  location.href = location.origin + "/home";
}
window.onbeforeunload = function(e) {
  hasChangeUser(1);
};
window.addEventListener("storage", function(e) {
  if (e.key == "currentUser") hasChangeUser();
});

Vue.use(pumaComponentEs, { env: process.env.VUE_APP_ENV });
Vue.use(OpOnlineForm, {
  store,
  subAppCode: "ASSPPC001",
  env: process.env.VUE_APP_ENV
});

Vue.use(PreSubmit);

Vue.config.debug = true;
window._ = _;

Vue.prototype.$http = req;

//原型上挂载axios，全局使用
Vue.prototype.axios = axios;
axios.defaults.timeout = 1000 * 60 * 5;

Vue.filter("dataFormat", function(dataStr, pattern = "YYYY-MM-DD HH:mm:ss") {
  if (dataStr) {
    return moment(dataStr).format(pattern);
  } else {
    return "";
  }
});

Vue.use(OpBpmnComponent, {
  appCode: "ASSP",
  subAppCode: "ASSPPC001",
  baseURL: window.apiageway, // 组件使用了网络请求，需要传入不同环境的请求域名，例如SIT环境下，传入：https://apigatewaysit.oppein.com
  token: CurrentUser.token, // 用户身份令牌token，需要动态获取，避免hardcode失效
  env: process.env.VUE_APP_ENV
});
Vue.use(AFTableColumn);
Vue.use(ElementUI, {
  i18n: (key, value) => i18n.t(key, value),
  size: "small"
});

// Vue.use(HotentUi, {
//   i18n: (key, value) => i18n.t(key, value)
// });

Vue.use(XLSX);
Vue.use(Print);
Vue.use(Formulas);
Vue.use(CurrentUser);
Vue.use(VueClipboard);

// 注册全局组件
Vue.component("HtSubmitButton", HtSubmitButton);
Vue.component("HtDeleteButton", HtDeleteButton);
Vue.component("EipUserSelector", EipUserSelector);

Vue.component("vue-ueditor-wrap", VueUeditorWrap);
initOppeinErrorCollect(Vue);
Vue.prototype.$echarts = echarts;
Vue.prototype.$store = store;
const app = new Vue({
  store,
  router,
  i18n,
  render: function(createElement) {
    if (
      "-ms-scroll-limit" in document.documentElement.style &&
      "-ms-ime-align" in document.documentElement.style
    ) {
      window.addEventListener(
        "hashchange",
        () => {
          var currentPath = window.location.hash.slice(1);
          if (this.$route.path !== currentPath) {
            this.$router.push(currentPath);
          }
        },
        false
      );
    }
    return createElement(App);
  }
}).$mount("#root");

let validateLocal = localStorage.getItem("lang");
let currentLocal = validateLocal || "zh-CN";
app.$validator.locale = currentLocal;

if (app.$validator) {
  for (let rule in validate) {
    app.$validator.rules[rule] = validate[rule];
  }
  app.$validator.dictionary.container = deepmerge(
    dict,
    app.$validator.dictionary.container,
    { clone: true }
  );
}

// 日期控件格式化
if ("zh-CN" == currentLocal) {
  moment.locale("zh-cn");
} else {
  moment.locale("en");
}

// el-tooltip 默认显示
Vue.prototype.$tooltipplacement = "bottom";
// 发起填报特批
Vue.prototype.$startSpecialReport = StartSpecialReport;
