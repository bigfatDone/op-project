import axios from "axios";
import { Message } from "element-ui";
import { Loading } from "element-ui";
import store from "@/store/login";
import router from "@/router.js";
import NProgress from "nprogress";
import "nprogress/nprogress.css";
import { getCookie } from "@/helper/cookieExpand";
axios.defaults.timeout = 100000;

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
    // let loadingInstance = Loading.service({ fullscreen: true }); //开始
    NProgress.start(); //开始
    store.state.loadding = true; //在请求发出之前进行一些操作
    config.headers = config.headers || {};
    config.headers["Accept-Language"] = localStorage.getItem("lang") || "zh-CN";
    config.headers["SubAppCode"] = "ASSPPC003";
    config.headers["AppCode"] = "ASSP";
    if (getCookie("Oauth2-AccessToken")) {
      config.headers["Oauth2-AccessToken"] = getCookie("Oauth2-AccessToken");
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
    if (res.data && res.data.state != undefined && res.data.state === false) {
      Message.error(res.data.message);
    }
    store.state.loadding = false; //在这里对返回的数据进行处理
    // loadingInstance.close(); // 结束
    NProgress.done(); // 结束

    if (res.data && (res.data.code == "110001" || res.data.code == "110013")) {
      sessionStorage.clear();
      const callBack = window.location.origin;
      window.location.href =
        res.data.data + callBack + "&AppCode=ASSP&SubAppCode=ASSPPC003";
    }

    return res;
  },
  error => {
    // 处理响应失败
    let loadingInstance = Loading.service({ fullscreen: true }); //开始
    if (error && error.response && error.response.status === 401) {
      sessionStorage.clear();
      router.push({ path: "/home" });
    } else if (error && error.response && error.response.status === 403) {
      let msg = "您没有权限请求此接口";
      if (error.response.data && error.response.data.path) {
        msg += ":" + error.response.data.path;
      }
      Message.error(msg + ",请联系管理员");
    }
    if (error && error.response && error.response.status === 500) {
      if (error.response.config.url.indexOf("saveForm") == -1) {
        //设计表单页面-控件没有绑定属性，点击保存后会有多个提示
        if (error.response.data && error.response.data.message) {
          Message.error(error.response.data.message);
        } else {
          Message.error(error.message);
        }
      }
    }
    NProgress.done(); // 结束
    loadingInstance.close(); // 结束
    return Promise.reject(error);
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
  get(url, type) {
    return this.request({ url, responseType: type });
  },
  post(url, data, params, responseType) {
    return this.request({
      url,
      data,
      params,
      method: "POST",
      responseType: responseType
    });
  },
  remove(url) {
    return this.request({ url, method: "DELETE" });
  },
  put(url) {
    return this.request({ url, method: "PUT" });
  },
  getContext() {
    return context;
  },
  download(url, name) {
    this.request({ url, responseType: "blob" }).then(res => {
      if (res.status === 200) {
        const content = res.data;
        const filename = name;
        // 创建隐藏的可下载链接
        const eleLink = document.createElement("a");
        eleLink.download = filename;
        eleLink.style.display = "none";
        // 下载内容转变成blob地址
        eleLink.href = URL.createObjectURL(content);
        // 触发点击
        document.body.appendChild(eleLink);
        eleLink.click();
        // 然后移除
        document.body.removeChild(eleLink);
      }
    });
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
