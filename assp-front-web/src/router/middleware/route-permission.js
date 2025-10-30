import store from "@/store";

export default async (to, from, next) => {
  const flatMenus = store.state.menu.flatMenus;
  // 新增白名单路由
  const whiteList = ["/home", "/404", "/401"];
  // 判断flatMenus中的alias是否等于to.path, 如果找到则返回true
  const hasPermission = path => {
    return flatMenus.some(menu => "/" + menu.alias === path);
  };

  const meta = to.meta || {};
  if (!hasPermission(to.path) && !whiteList.includes(to.path) && meta.auth) {
    next("/403");
    return;
  }
  next();
};
