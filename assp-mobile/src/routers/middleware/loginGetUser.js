import store from "@/store";
import utils from "@/utils.js";
export default (to, from, next) => {
  if (
    window.location.href.includes("noLogin") ||
    to.name === "login" ||
    (to.meta && to.meta.noAuth)
  ) {
    next();
  } else {
    // 用户切换会通过url带入新的token
    let refresh = false;
    let AccessToken =
      utils.getQueryVariable("AccessToken") || utils.getQueryVariable("token");
    if (AccessToken) {
      sessionStorage.setItem("Oauth2-AccessToken", AccessToken);
      store.dispatch("login/clearCurrentUserAction");
      refresh = true;
    } else {
      refresh = false;
    }
    store.dispatch("login/loadCurrentUser", refresh).then(
      res => {
        store._vm.$root.$emit("load-currentUser-complete", res);
        next();
      },
      err => {
        console.log("获取用户信息失败", err);
      }
    );
  }
};
