import Vue from "vue";
import Router from "vue-router";
import store from "@/store";
import routes from "./routes";
import { hasChangeUser } from "@/helper/cookieExpand";
import utils from "@/utils.js";
import routeNavigation from "./middleware/route-navigation";
import routePermission from "./middleware/route-permission";
import routeFirstLoading from "./middleware/route-first-loading";
import routeWindowTitle from "./middleware/route-window.title";
import routeSetSinglePage from "./middleware/route-set-single-page";
Vue.use(Router);

var router = new Router({
  mode: "history",
  base: process.env.BASE_URL,
  routes
});

router.beforeEach(routeSetSinglePage);
router.beforeEach(routeWindowTitle);
router.beforeEach(routeNavigation);
router.beforeEach(async (to, from, next) => {
  // 获取用户接口权限
  store.dispatch("menu/getCurrentUserMethodAuth");
  // 获取动态资源目录
  // store.dispatch("menu/getSyncMenus");

  // 进入页面之前先获取用户信息
  if (!utils.noAuthFn()) {
    await Promise.all([
      store.dispatch("ucenterDic/actionLoadBpmDic"),
      store.dispatch("login/loadCurrentUser")
    ]);
  }
  if (hasChangeUser()) return;
  let subAppCode = to.meta.subAppCode || "ASSPPC001";
  store._vm.$root.$emit("login-completed", subAppCode);
  // 埋点
  if (from.name && to.name !== "home" && window.opCollect) {
    if (subAppCode) {
      window.opCollect.setAppCode(subAppCode);
    }
  }
  // 两个请求现在都执行完成
  next();
});
router.beforeEach(routePermission);

router.afterEach(routeFirstLoading);

router.onError(error => {
  const jsPattern = /Loading chunk (\S)+ failed/g;
  const cssPattern = /Loading CSS chunk (\S)+ failed/g;
  const isChunkLoadFailed = error.message.match(jsPattern || cssPattern);
  const targetPath = router.history.pending.fullPath;
  if (isChunkLoadFailed) {
    localStorage.setItem("targetPath", targetPath);
    window.location.reload();
  }
});

router.onReady(() => {
  const targetPath = localStorage.getItem("targetPath");
  const tryReload = localStorage.getItem("tryReload");
  if (targetPath) {
    localStorage.removeItem("targetPath");
    if (!tryReload) {
      router.replace(targetPath);
      localStorage.setItem("tryReload", true);
    } else {
      localStorage.removeItem("tryReload");
    }
  }
});

export default router;
