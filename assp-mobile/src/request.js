import axios from "axios";
import { Notify } from "vant";
import { Loading } from "element-ui";
import store from "@/store/login";
import router from "@/routers/router.js";
import NProgress from "nprogress";
import "nprogress/nprogress.css";
import { getToken } from "./helper/url";
import qs from "qs";
import { removeOuterToken, hasOuterToken } from "./composables/useExternalUser";
import { isFeishu, redirectToFeishu } from "./composables/useFeishuLogin";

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

// 请求拦截（配置发送请求的信息）
axios.interceptors.request.use(
  config => {
    // 处理请求之前的配置
    if (config.data && config.data.userQsStringufy) {
      delete config.data.userQsStringufy;
      config.data = qs.stringify(config.data);
    }
    NProgress.start(); //开始
    store.state.loadding = true; //在请求发出之前进行一些操作
    config.headers = config.headers || {};
    config.headers["Accept-Language"] = localStorage.getItem("lang") || "zh-CN";
    config.headers["SubAppCode"] = "ASSPAP002";
    config.headers["AppCode"] = "ASSP";
    const currentUser = store.state.currentUser;
    currentUser &&
      currentUser.token &&
      (config.headers.Authorization = `Bearer ${currentUser.token}`);
    let AccessToken = getToken();
    if (AccessToken) {
      config.headers["Oauth2-AccessToken"] = AccessToken;
    }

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
    if (
      res.data &&
      ((res.data.state != undefined && res.data.state === false) ||
        (res.data.status != undefined && res.data.status === false))
    ) {
      Notify({ type: "danger", message: res.data.message });
    }
    store.state.loadding = false; //在这里对返回的数据进行处理
    // loadingInstance.close(); // 结束
    NProgress.done(); // 结束
    if (res.data && (res.data.code == "110001" || res.data.code == "110013")) {
      const isToLogin = sessionStorage.getItem("isToLogin");
      sessionStorage.clear();
      if (isToLogin) sessionStorage.setItem("isToLogin", isToLogin);
      sessionStorage.setItem("__PLUGIN_SUB_APPCODE__", "ASSPAP002");
      if (isFeishu()) {
        const feishuUrl = redirectToFeishu();
        if (feishuUrl) {
          window.location.href = feishuUrl;
        } else {
          router.push({
            name: "login",
            query: {
              return_url: encodeURIComponent(location.href)
            }
          });
        }
      } else if (
        !location.href.includes("login") &&
        !hasOuterToken() &&
        window.navigator.userAgent.indexOf("Lark") === -1
      ) {
        router.push({
          name: "login",
          query: {
            return_url: encodeURIComponent(location.href)
          }
        });
      }

      if (hasOuterToken()) {
        removeOuterToken();
      }
    }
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
        Notify({ type: "danger", message: error.response.data.message });
      } else {
        Notify({ type: "danger", message: error.message });
      }
    }
    NProgress.done(); // 结束
    loadingInstance.close(); // 结束
    if (
      error &&
      typeof error === "string" &&
      error.indexOf("timeout of") != -1
    ) {
      Notify({ type: "danger", message: "请求超时" });
    }
    // return Promise.reject(error);
  }
);

export default {
  request(data) {
    let reqData = data.data || {};
    //支持表达式作为域名解析
    data.url = this.parseUrl(data.url);
    //统一拼接域名接口
    if (data.url.indexOf("http") == -1) {
      data.url = domainName + data.url;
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
    return axios(requestData);
  },
  get(url, params, type) {
    return this.request({ url, params, responseType: type });
  },
  post(url, data, responseType, headers, params) {
    return this.request({
      url,
      data,
      method: "POST",
      responseType: responseType,
      headers: headers,
      params
    });
  },
  put(url, data, responseType, headers, params) {
    return this.request({
      url,
      data,
      method: "PUT",
      responseType: responseType,
      headers: headers,
      params
    });
  },
  remove(url) {
    return this.request({ url, method: "DELETE" });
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
