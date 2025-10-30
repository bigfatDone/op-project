import store from "@/store/login";
import Cookies from "js-cookie";
import { MessageBox } from "element-ui";
/**
 * Created by Zyy.
 * User: zouyingyang@qq.com
 * Date: 2019/3/13
 * Time: 11:39
 * Desc:
 */

/**
 * @desc 获取cookie
 * @param name cookie的key
 * @returns {string}
 */
export const getCookie = name => {
  delErrorCookie();
  var arr = document.cookie.split("; ");
  for (let i = 0; i < arr.length; i++) {
    const arr2 = arr[i].split("=");
    if (arr2[0] === name) {
      return arr2[1];
    }
  }
  return "";
};

/**
 * 设置cookie
 * @param name cookie的key
 * @param value cookie的value
 * @param expiredays 设置过期时间
 */
export const setCookie = (name, value, expiredays) => {
  let exdate = new Date();
  exdate.setDate(exdate.getDate() + expiredays);
  document.cookie =
    name +
    "=" +
    escape(value) +
    (expiredays == null ? "" : ";expires=" + exdate.toGMTString());
};

/**
 * @desc 删除cookie
 * @param name cooie的key
 */
export const delCookie = name => {
  let exp = new Date();
  exp.setTime(exp.getTime() - 1);
  let cval = getCookie(name);
  if (cval != null) {
    document.cookie = name + "=" + cval + ";expires=" + exp.toGMTString();
  }
};

/**
 * @desc 获取url参数
 * @param {String} name  想要获取的参数名字
 */
export const getQueryString = name => {
  var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)");
  var r = window.location.search.substr(1).match(reg);
  if (r != null) return unescape(r[2]);
  return null;
};

var JumpType = false;
/**
 * @desc 检查当前页面是否已经切换用户
 * @param {Boolean} type  是否弹窗询问
 */
export const hasChangeUser = type => {
  const currentUser = store.state.currentUser;
  const newUser = localStorage.getItem("currentUser")
    ? JSON.parse(localStorage.getItem("currentUser"))
    : null;
  if (currentUser && newUser && currentUser.account != newUser.account) {
    if (!type) {
      MessageBox.confirm("当前页面已切换账号，即将刷新页面!", "提示", {
        showCancelButton: false,
        closeOnClickModal: false,
        closeOnPressEscape: false,
        closeOnHashChange: false,
        type: "warning"
      })
        .then(() => {
          JumpType = true;
          location.href = location.origin + "/home";
        })
        .catch(() => {
          JumpType = true;
          location.href = location.origin + "/home";
        });
      setTimeout(() => {
        JumpType = true;
        location.href = location.origin + "/home";
      }, 5000);
    } else if (!JumpType) {
      sessionStorage.setItem("hasChangeUser", 1);
    }
    return true;
  }
  return false;
};

// 这里要找一下cookie,如果出现两个Oauth2-AccessToken,就是有问题，这时删掉一个就行了,但是要保留其他的cookie
function delErrorCookie() {
  const cookies = document.cookie.split(";");
  // 如果有两个Oauth2-AccessToken，就删除一个
  const findCookie = cookies.filter(item => {
    return item.indexOf("Oauth2-AccessToken") > -1;
  });
  if (findCookie.length > 1) {
    console.log(findCookie);
    findCookie.forEach(item => {
      if (item.indexOf("Oauth2-AccessToken") > -1) {
        // 删除这个cookie，保留其他cookies
        Cookies.remove("Oauth2-AccessToken", { path: "/" });
      }
    });
  }
}
