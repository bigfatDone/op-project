import Vue from "vue";
import dayjs from "dayjs"; //日期格式化插件
import utils from "@/utils.js";
import i18n from "@/lang/index.js";
import { Base64 } from "js-base64";
import req from "@/request.js";

Vue.filter("dateformat", function(dataStr, pattern = "YYYY-MM-DD HH:mm:ss") {
  if (dataStr) {
    return dayjs(dataStr).format(pattern);
  } else {
    return "";
  }
}); //VUE页面使用：{{ newsinfo.add_time | dateformat('YYYY-MM-DD HH:mm:ss')}}

Vue.filter("numFilter", function(value, type) {
  if (type == "thousandBit") {
    return utils.thousandBit(value);
  } else if (type == "currency") {
    return utils.convertCurrency(value);
  } else {
    return value;
  }
});

const backendValidate = {
  validate: (value, args) => {
    let url = args.url;
    let submitFormData = args.submitFormData || false;
    return new Promise((resolve, reject) => {
      form.backendValidate(
        { url: url, param: value, submitFormData: submitFormData },
        res => {
          resolve(res);
        }
      );
    });
  },
  options: {
    hasTarget: false,
    immediate: true
  },
  paramNames: ["url", "submitFormData"]
};
const frontJSValidate = {
  validate: (value, args) => {
    if (value instanceof Object && !Array.isArray(value)) {
      return true;
    }
    return new Promise(resolve => {
      let str = args.jsScript;
      let subIndex = null;
      let [jsScript, index] = str.split("@");
      jsScript = Base64.decode(jsScript);
      subIndex = index;
      let formElementAry = document.getElementsByName("online-form");
      let data = {};
      if (formElementAry && formElementAry.length == 1) {
        let frmInst = formElementAry[0].__vue__;
        data = JSON.parse(JSON.stringify(frmInst.data));
      }
      function evil() {
        let Fn = Function("value", "data", "i18n", "subIndex", jsScript); //一个变量指向Function，防止有些前端编译工具报错
        let result;
        try {
          result = Fn(value, data, i18n, subIndex);
        } catch (err) {
          console.log("js自定义校验语法错误:" + err);
          result = false;
        }
        return result;
      }
      resolve(evil());
    });
  },
  options: {
    hasTarget: false,
    immediate: true
  },
  paramNames: ["jsScript"]
};

//  只能在rules 对象下添加校验规则
let rules = {
  isExist: {
    validate: (value, args) => {
      if (args.isTrue) {
        return true;
      }
      if (!value || !args) {
        return true;
      } else {
        let url = args.requestUrl;
        if (url) {
          return new Promise((resolve, reject) => {
            req.get(url + value).then(resp => {
              let data = resp.data;
              let result = { valid: false };
              if (data.state) {
                result = { valid: !data.value };
              }
              resolve(result);
            });
          });
        } else {
          return { valid: true };
        }
      }
    },
    options: {
      hasTarget: false,
      immediate: false
    },
    paramNames: ["requestUrl", "isTrue"]
  },
  time: {
    validate: (value, args) => {
      if (!value) {
        return true;
      } else {
        let dateVal = "";
        if (value.constructor == String) {
          dateVal = value;
        } else if (typeof value == "object") {
          dateVal = value.value;
          if (
            !dateVal ||
            value.constructor == Date ||
            (dateVal && dateVal.constructor == Date)
          ) {
            return true;
          }
        }
        var re = /^(?:[01]?\d|2[0-3])(?::[0-5]?\d){2}$/g.test(dateVal.trim());
        return re;
      }
    },
    options: {
      hasTarget: false,
      immediate: true
    },
    paramNames: []
  },
  date: {
    validate: (value, args) => {
      if (!value) {
        return true;
      } else {
        let dateVal = "";
        if (value.constructor == String) {
          dateVal = value;
        } else if (typeof value == "object") {
          dateVal = value.value;
          if (
            !dateVal ||
            value.constructor == Date ||
            (dateVal && dateVal.constructor == Date)
          ) {
            return true;
          }
        }
        var re = /^([0-9]{3}[1-9]|[0-9]{2}[1-9][0-9]{1}|[0-9]{1}[1-9][0-9]{2}|[1-9][0-9]{3})-(((0[13578]|1[02])-(0[1-9]|[12][0-9]|3[01]))|((0[469]|11)-(0[1-9]|[12][0-9]|30))|(02-(0[1-9]|[1][0-9]|2[0-8])))/g.test(
          dateVal.trim()
        );
        return re;
      }
    },
    options: {
      hasTarget: false,
      immediate: true
    },
    paramNames: []
  },
  mobile: {
    validate: value => {
      if (!value) {
        return true;
      } else {
        return /^1[3|4|5|6|7|8|9][0-9]{9}$/.test(value);
      }
    },
    options: {
      hasTarget: false,
      immediate: false
    },
    paramNames: []
  }
};
function handleFrontJSValidateString(str, index) {
  let _str = str;
  if (str && str.indexOf("frontJSValidate") > -1 && !Number.isNaN(index)) {
    let validateList = str.split("|");
    const itemIndex = validateList.findIndex(
      item => item.indexOf("frontJSValidate") > -1
    );
    validateList[itemIndex] = validateList[itemIndex] + "@" + String(index);
    _str = validateList.join("|");
  }
  return _str;
}

rules.backendValidate = backendValidate;
rules.frontJSValidate = frontJSValidate;

export { handleFrontJSValidateString };
export default rules;
