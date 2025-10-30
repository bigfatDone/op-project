import utils from "@/utils.js";
import { getCookie, delCookie } from "./cookieExpand";
export const obj2query = obj => {
  if (!obj || typeof obj !== "object" || obj instanceof Array) {
    return void 0;
  }
  const value = Object.entries(obj)
    .reduce((a, b) => {
      a.push(`${encodeURIComponent(b[0])}=${encodeURIComponent(b[1])}`);
      return a;
    }, [])
    .join("&");
  return value ? `?${value}` : "";
};

export const query2Obj = (url, keyStrFuc) => {
  const queryObj = {};
  if (url.split("?").length > 1) {
    const queryStr = url.split("?")[1];
    if (!queryStr) return queryObj;
    queryStr.split("&").forEach(item => {
      if (item && item.split("=").length > 0) {
        let [key, val] = item.split("=");
        key = keyStrFuc ? keyStrFuc(key) : key;
        if (key) queryObj[key] = val || "";
      }
    });
  }
  return queryObj;
};

// 获取token
export const getToken = () => {
  let AccessToken =
    utils.getQueryVariable("AccessToken") || utils.getQueryVariable("token");
  let AccessTokenFromStorage = sessionStorage.getItem("Oauth2-AccessToken");
  let AccessTokenFromCookie = getCookie("Oauth2-AccessToken");
  // 如果cookie和sessionStorage都有值，但是不一样，需要删除cookie
  if (
    AccessTokenFromCookie &&
    AccessTokenFromStorage &&
    AccessTokenFromCookie !== AccessTokenFromStorage
  ) {
    delCookie("Oauth2-AccessToken");
    AccessTokenFromCookie = null;
  }
  return AccessToken || AccessTokenFromCookie || AccessTokenFromStorage;
};

function cleanArray(actual) {
  const newArray = [];
  for (let i = 0; i < actual.length; i++) {
    if (actual[i]) {
      newArray.push(actual[i]);
    }
  }
  return newArray;
}
/**
 * @param {Object} json
 * @returns {Array}
 */
export function param(json, enCode = true) {
  if (!json) return "";
  return cleanArray(
    Object.keys(json).map(key => {
      if (json[key] === undefined) return "";
      if (enCode) {
        return encodeURIComponent(key) + "=" + encodeURIComponent(json[key]);
      } else {
        return key + "=" + json[key];
      }
    })
  ).join("&");
}
