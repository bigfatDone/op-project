export default async (to, from, next) => {
  // 获取所有父级路由的名称
  const getTitleFromRoute = route => {
    const titles = [];
    if (route.meta && route.meta.name) {
      titles.push(route.meta.name);
    }
    if (route.matched) {
      route.matched.forEach(record => {
        if (
          record.meta &&
          record.meta.name &&
          !titles.includes(record.meta.name)
        ) {
          titles.unshift(record.meta.name);
        }
      });
    }
    return titles.join(" - ");
  };

  // 设置窗口标题
  const title = getTitleFromRoute(to);
  if (title) {
    document.title = title;
  }

  next();
};
