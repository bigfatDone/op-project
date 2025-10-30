import "@/sso";
import Vue from "vue";
import "@babel/polyfill";
import CompositionApi from "@vue/composition-api";
Vue.use(CompositionApi);
import App from "./App.vue";
import store from "./store";
import router from "./routers/router";
import Print from "vue-print-nb"; //打印插件
import "@/assets/icon/iconfont.css";
import "../theme/index.css";
import ElementUI from "element-ui";
import "element-ui/lib/theme-chalk/index.css";
import i18n from "@/lang/index.js";
import dayjs from "dayjs";
import VueUeditorWrap from "@/components/vueUeditorWrap/vue-ueditor-wrap.vue"; //引入富文本组件
import echarts from "echarts"; //引入echarts
import "@third-part/hotent-ui/lib/hotent-ui.css";
import "@/directive.js";
import req from "@/request.js";
import deepmerge from "deepmerge";
import validate from "@/validate.js";
import dict from "@/lang/dict.js";
import { Lazyload } from "vant";
import VueHtml5Plus from "vue-html5plus";
import Formulas from "@/formulas.js";
import utils from "@/utils.js";
import html5Plus from "@/html5Plus.js";
import HeaderBar from "@/components/tabbar/HeaderBar.vue";
import $ from "jquery";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
// oppein-component
import "./libs/oppein-component";
import "@/statistics.js";
import "element-ui/lib/theme-chalk/index.css";
import "@/assets/css/element-custom.scss";
import "../src/assets/css/variables.css";

// 工作流相关
import opFlowComponent from "@oppein/op-flow-component";
import OpOnlineForm from "@oppein/op-web-form";
import "@oppein/op-web-form/lib/op-web-form.css";
import "@oppein/op-flow-component/lib/op-flow-component.css";
import "./icons/index";

// libs
import "@/libs/vant";
import opUpload from "./libs/op-upload";
Vue.use(opUpload);

// plugins
import CurrentUser from "@/currentUser";
Vue.use(CurrentUser);

// vconsole
import Vconsole from "vconsole";
if (process.env.VUE_APP_CONSOLE === "show") {
  new Vconsole();
}

// FIXME: 暂时注册本地的eipUserSelector，后续要添加到web-form
Vue.component(EipUserSelector.name, EipUserSelector);
Vue.use(OpOnlineForm, {
  store,
  subAppCode: "ASSPAP002",
  env: process.env.VUE_APP_ENV
});
Vue.use(opFlowComponent, { env: process.env.VUE_APP_ENV });

Vue.use(Formulas);

// 注册时可以配置额外的选项
Vue.use(Lazyload, {
  lazyComponent: true
});

Vue.filter("dataFormat", function(dataStr, pattern = "YYYY-MM-DD HH:mm:ss") {
  if (dataStr) {
    return dayjs(dataStr).format(pattern);
  } else {
    return "";
  }
});

Vue.filter("timeLag", function(difference) {
  var r = "",
    ////计算出相差天数
    days = Math.floor(difference / (24 * 3600 * 1000)),
    //计算出小时数
    leave1 = difference % (24 * 3600 * 1000), //计算天数后剩余的毫秒数
    hours = Math.floor(leave1 / (3600 * 1000)),
    //计算相差分钟数
    leave2 = leave1 % (3600 * 1000), //计算小时数后剩余的毫秒数
    minutes = Math.floor(leave2 / (60 * 1000)),
    //计算相差秒数
    leave3 = leave2 % (60 * 1000), //计算分钟数后剩余的毫秒数
    seconds = Math.round(leave3 / 1000);
  if (days > 0) r += days + "天";
  if (hours > 0) r += hours + "小时";
  if (minutes > 0) r += minutes + "分钟";
  if (seconds > 0) r += seconds + "秒";
  return r;
});

Vue.filter("countDate", function(date) {
  var currentDate = new Date().getTime();
  date = new Date(Date.parse(date.replace(/-/g, "/"))).getTime();
  if (date != undefined) {
    var total = (currentDate - date) / 1000;
    var day = parseInt(total / (24 * 60 * 60)); //计算整数天数
    var afterDay = total - day * 24 * 60 * 60; //取得算出天数后剩余的秒数
    var hour = parseInt(afterDay / (60 * 60)); //计算整数小时数
    var afterHour = total - day * 24 * 60 * 60 - hour * 60 * 60; //取得算出小时数后剩余的秒数
    var min = parseInt(afterHour / 60); //计算整数分
    var afterMin = parseInt(
      total - day * 24 * 60 * 60 - hour * 60 * 60 - min * 60
    ); //取得算出分后剩余的秒数
    var val = "";
    if (day != 0) {
      val += day + "天";
    }
    if (hour != 0) {
      val += hour + "小时";
    }
    if (min != 0) {
      val += min + "分钟";
      if (afterMin != 0) {
        val += afterMin + "秒前";
      }
    }
    if (!val) {
      val += "刚刚";
    }
    return val;
  }
});

// 全局注册
Vue.component("vue-ueditor-wrap", VueUeditorWrap);
Vue.component("HeaderBar", HeaderBar);
Vue.config.debug = true;

import _ from "lodash";
window._ = _;

Vue.prototype.$http = req;
Vue.prototype.$asspMobileUtils = utils;
Vue.use(ElementUI, {
  i18n: (key, value) => i18n.t(key, value),
  size: "small"
});

Vue.use(VueHtml5Plus);
Vue.use(html5Plus);
Vue.use(Print);

$("body").on("focus", "div.el-date-editor input", function() {
  document.activeElement.blur(); //屏蔽默认键盘弹出；
});

Vue.component("vue-ueditor-wrap", VueUeditorWrap);
Vue.prototype.$echarts = echarts;
// 注册全局公式计算组件
Vue.directive("formula", {
  bind(el, binding, vnode) {
    let propsData = vnode.context.$options.propsData;
    //初始化的时候，如果没有值，则用公式的计算结果来赋值给当前字段
    let oldVal = utils.getValueByPath(propsData, binding.value.bindPath);
    if (propsData && !oldVal && oldVal !== 0) {
      utils.setValueByPath(
        propsData,
        binding.value.bindPath,
        binding.value.value
      );
    }
  },
  update(el, binding, vnode) {
    if (binding.oldValue.value instanceof Date) {
      if (binding.oldValue.value.getTime() !== binding.value.value.getTime()) {
        utils.setValueByPath(
          vnode.context.$options.propsData,
          binding.value.bindPath,
          binding.value.value
        );
      }
    } else {
      if (binding.oldValue.value != binding.value.value) {
        utils.setValueByPath(
          vnode.context.$options.propsData,
          binding.value.bindPath,
          binding.value.value
        );
      }
    }
  }
});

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
window.app = app;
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
  dayjs.locale("zh-cn");
} else {
  dayjs.locale("en");
}

// el-tooltip 默认显示
Vue.prototype.$tooltipplacement = "bottom";
