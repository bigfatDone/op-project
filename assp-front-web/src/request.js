import axios from "axios";
import { Message } from "element-ui";
import { Loading } from "element-ui";
import store from "@/store";
import router from "@/router/index.js";
import NProgress from "nprogress";
import { saveAs } from "file-saver";
import { hasChangeUser } from "@/helper/cookieExpand";
import { getOauth2AccessToken } from "./helper/query";
import "nprogress/nprogress.css";
import { redirectToFeishu } from "./helper/redirectToFeishu";
import { HookFunction } from "@oppein/oppein-component";
const { removeOuterToken, hasOuterToken } = HookFunction;
import utils from "@/utils.js";

axios.defaults.timeout = 1000 * 60 * 2;

axios.defaults.withCredentials = true;

let pending = []; //声明一个数组用于存储每个ajax请求的取消函数和ajax标识
let cancelToken = axios.CancelToken;
let removePending = ever => {
  for (let p in pending) {
    if (
      pending[p].u === ever.url + "&" + ever.method &&
      pending[p].data === eval.data
    ) {
      //当当前请求在数组中存在时执行函数体
      pending[p].f(); //执行取消操作
      pending.splice(p, 1); //把这条记录从数组中移除
    }
  }
};
//是否展示错误信息
function isShowError(url) {
  let notShowList = [
    "/assp/djsInfo/v1/importDjsExcel",
    "/assp/subsidiesProject/v1/createBpmOrder",
    "elec/contract/pub/instance/current/signUrl",
    "elec/contract/pub/instance/import",
    "info/instance/importInfoInstance",
    "elec/contract/pub/instance/validateImport",
    "/info/instance/importInfoInstance/validate",
    "/elec/contract/pub/instance/republish",
    "/order/supplierUpgrade",
    "/investment/contract/ins/validateAndImport",
    "/elec/contract/pub/instance/investment/validateImport",
    "elecsign/import/validate",
    "/collaborativeOrder/urge"
  ];
  for (let i = 0; i < notShowList.length; i++) {
    if (url.indexOf(notShowList[i]) != -1) return false;
  }
  return true;
}
// 请求拦截（配置发送请求的信息）
axios.interceptors.request.use(
  config => {
    const { history } = router;
    // 处理请求之前的配置
    // let loadingInstance = Loading.service({ fullscreen: true }); //开始
    NProgress.start(); //开始
    config.headers = config.headers || {};
    config.headers["Accept-Language"] = localStorage.getItem("lang") || "zh-CN";
    config.headers["SubAppCode"] = "ASSPPC001";
    config.headers["AppCode"] = "ASSP";
    if (getOauth2AccessToken()) {
      config.headers["Oauth2-AccessToken"] = getOauth2AccessToken();
    }
    if (history.current.meta) {
      if (history.current.meta.subAppCode) {
        config.headers["SubAppCode"] = history.current.meta.subAppCode;
        config.headers["AppCode"] = history.current.meta.appCode || "ASSP";
      }
    }
    const currentUser = store.state.currentUser;
    currentUser &&
      currentUser.token &&
      (config.headers.Authorization = `Bearer ${currentUser.token}`);
    removePending(config); //在一个ajax发送前执行一下取消操作
    config.cancelToken = new cancelToken(c => {
      // 将请求的地址和请求的方式构建为一个字符串存放到请求数组中
      pending.push({
        u: config.url + "&" + config.method,
        f: c,
        data: config.data
      });
    });
    return config;
  },
  error => {
    // 请求失败的处理
    NProgress.done(); // 结束
    // loadingInstance.close(); // 结束
    return Promise.reject(error);
  }
);

// 响应拦截（配置请求回来的信息）
axios.interceptors.response.use(
  res => {
    // 处理响应数据
    // let loadingInstance = Loading.service({ fullscreen: true }); //开始
    removePending(res.config); //在一个ajax响应后再执行一下取消操作，把已经完成的请求从pending中移除
    // 接受所有响应数据
    if (res.config.getMsg) return res;
    if (isShowError(res.config.url) && !utils.noAuthFn()) {
      if (res.data && res.data.state != undefined && res.data.state === false) {
        Message.error(res.data.message);
      }
      if (res && res.data && res.data.status === false) {
        Message.error(res.data.message);
      }
    }
    if (res.data && (res.data.code == "110001" || res.data.code == "110013")) {
      // 取消其他请求
      pending.forEach(item => {
        item.f();
      });
      sessionStorage.clear();
      // zuul 跳转登录页面回调链接处理
      const currentUri = new URL(window.location.href);
      currentUri.pathname = window.location.pathname;
      const authUri = new URL(res.data.data);
      authUri.searchParams.set("client_redirect_uri", currentUri.toString());
      authUri.searchParams.set("AppCode", "ASSP");
      authUri.searchParams.set("SubAppCode", "ASSPPC001");
      // let callBack = window.location.origin;
      if (window.parent && !utils.noAuthFn()) {
        window.parent.postMessage(
          {
            type: "goLogin",
            data: authUri.toString()
          },
          "*"
        );
      }
      // 适配无界，token失效通知主应用
      if (window.__POWERED_BY_WUJIE__) {
        window.$wujie.bus.$emit("auth-state", res.data);
      } else if (!utils.noAuthFn()) {
        if (getOauth2AccessToken()) {
          store.dispatch("login/logoutAndCleanUp").then(() => {
            const feishuUrl = redirectToFeishu();
            if (feishuUrl) {
              window.location.href = feishuUrl;
            } else {
              window.location.href = authUri.toString();
            }
          });
        } else {
          const feishuUrl = redirectToFeishu();
          if (feishuUrl) {
            window.location.href = feishuUrl;
          } else {
            window.location.href = authUri.toString();
          }
        }
      }
      if (hasOuterToken()) {
        removeOuterToken();
      }
    }
    // loadingInstance.close(); // 结束
    NProgress.done(); // 结束
    return res;
  },
  error => {
    // 处理响应失败
    let loadingInstance = Loading.service({ fullscreen: true }); //开始
    if (error && error.response && error.response.status === 401) {
      sessionStorage.clear();
      router.push({ path: "/home" });
    }
    if (error && error.response && error.response.status === 500) {
      if (error.response.data && error.response.data.message) {
        Message.error(error.response.data.message);
      } else {
        Message.error(error.message);
      }
    }
    NProgress.done(); // 结束
    loadingInstance.close(); // 结束
    if (
      error &&
      error.message &&
      (error.message.indexOf("Network Error") != -1 ||
        error.message.indexOf("timeout of") != -1)
    ) {
      Message.error("请求超时");
    }
    return Promise.reject(error);
  }
);

export default {
  request(data) {
    if (hasChangeUser()) return;
    let reqData = data.data || {};
    //支持表达式作为域名解析
    data.url = this.parseUrl(data.url);
    //统一拼接域名接口
    if (data.url.indexOf("http") == -1) {
      data.url = domainName + data.url;
    }
    if (
      window.agentLeaderId &&
      window.agentLeaderId != "0" &&
      data.url.indexOf("leaderId=") < 0 &&
      window.location.href.indexOf("/task/") > 1
    ) {
      let mark = "&";
      if (data.url.indexOf("?") < 0) {
        mark = "?";
      }
      data.url += mark + "leaderId=" + window.agentLeaderId;
    }
    let requestData = {
      url: data.url,
      data: reqData,
      method: data.method || "GET",
      params: data.params || {},
      onUploadProgress: data.onUploadProgress || null,
      headers: data.headers || "",
      responseType: data.responseType || "json"
    };
    if (data.getMsg) {
      requestData.getMsg = data.getMsg;
    }
    return axios(requestData);
  },
  downloadFile(url, fileName) {
    saveAs(url, fileName);
  },
  get(url, params, type) {
    return this.request({ url, params, responseType: type });
  },
  post(url, data, responseType, headers, getMsg) {
    return this.request({
      url,
      data,
      method: "POST",
      responseType: responseType,
      headers,
      getMsg
    });
  },
  put(url, data, responseType) {
    return this.request({
      url,
      data,
      method: "PUT",
      responseType: responseType
    });
  },
  remove(url, params) {
    return this.request({ url, method: "DELETE", params });
  },
  getContext() {
    return context;
  },
  parseUrl(url) {
    if (url === "") return;
    var ctx = this.getContext(),
      reg = /^(\$\{(\w+)\})\/.*$/;

    var match = reg.exec(url);
    if (match != null) {
      var name = match[2],
        mc = match[1],
        val = ctx[name];
      if (!val) {
        throw new Error(
          "The '" +
            name +
            "' in url:" +
            url +
            " does not defined in context provider."
        );
      }
      return url.replace(mc, val);
    } else {
      return url;
    }
  }
};
