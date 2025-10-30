import { Base64 } from "js-base64";
const BaseURL = window.context;
export const base64EncodeUrl = url => {
  return window.encodeURIComponent(Base64.encode(url));
};

export const filePreviewUrl = url => {
  const path = `${BaseURL.filePreview}?url=${base64EncodeUrl(url)}`;
  window.open(path);
};

export const downloadFile = (blob, fileName) => {
  const eleLink = document.createElement("a");
  eleLink.download = fileName;
  eleLink.style.display = "none";
  eleLink.href = URL.createObjectURL(blob);
  document.body.appendChild(eleLink);
  eleLink.click();
  document.body.removeChild(eleLink);
};

export const toDecimal2 = x => {
  let f = parseFloat(x);
  if (isNaN(f)) {
    return false;
  }
  f = Math.round(x * 100) / 100;
  let s = f.toString();
  let rs = s.indexOf(".");
  if (rs < 0) {
    rs = s.length;
    s += ".";
  }
  while (s.length <= rs + 2) {
    s += "0";
  }
  return s;
};
export const regFenToYuan = fen => {
  let num = fen;
  num = fen * 0.01;
  num += "";
  const reg =
    num.indexOf(".") > -1
      ? /(\d{1,3})(?=(?:\d{3})+\.)/g
      : /(\d{1,3})(?=(?:\d{3})+$)/g;
  num = num.replace(reg, "$1");
  num = toDecimal2(num);
  return num;
};

/**
 * 使用‘ key1.key2 ’字符串获取对象的值
 * @param {*} obj 目标对象
 * @param {*} key 带'.'的字符串
 * @param {*} def 默认值
 * @param {*} noNull 是否判断null
 */
export const getByPath = (obj, key, def, noNull) => {
  var _p = 0;
  key = key.split ? key.split(".") : key;
  while (obj && _p < key.length) obj = obj[key[_p++]];
  if (noNull)
    return obj === undefined || obj === null || _p < key.length ? def : obj;
  return obj === undefined || _p < key.length ? def : obj;
};

/**
 * 给数组按照某一个指定属性去重
 * @param {string} key 依据的key属性
 * @param {array} list 要去重的数组
 */
export const dropRepeat = (list, key) => {
  let middleware = [];
  let result = [];
  if (Array.isArray(list)) {
    result = list.filter(i => {
      if (i[key] && !middleware.includes(i[key])) {
        middleware.push(i[key]);
        return true;
      }
    });
  }
  return result;
};

export const signList = [
  { label: "<", value: "lt" },
  { label: "≤", value: "le" },
  { label: ">", value: "gt" },
  { label: "≥", value: "ge" },
  { label: "< x <", value: "ltlt" },
  { label: "< x ≤", value: "ltle" },
  { label: "≤ x <", value: "lelt" },
  { label: "≤ x ≤", value: "between" }
];
