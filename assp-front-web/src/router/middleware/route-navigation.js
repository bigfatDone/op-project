export default (to, from, next) => {
  let target;
  let crumbsList = sessionStorage.getItem("crumbsList") || "[]";
  let newTo = {
    path: to.path,
    fullPath: to.fullPath,
    meta: to.meta,
    name: to.name,
    query: to.query,
    params: to.params
  };
  if (to.path.includes("/iframe/")) to.meta.name = to.query.name; // iframe 的路由名字从 query 的 name 传过去
  const isAddCrumbs = newTo => {
    let blacklist = ["home", "analysis", "403", "404", "500"];
    return blacklist.join(",").indexOf(newTo.name) === -1;
  };
  let isExistence = false;
  crumbsList = JSON.parse(crumbsList);
  crumbsList.forEach((list, index) => {
    if (newTo.path === list.path) {
      isExistence = true;
      crumbsList[index] = newTo;
    }
  });
  isAddCrumbs(newTo) && !isExistence && crumbsList.push(newTo);
  if (crumbsList.length > 8) {
    crumbsList = crumbsList.slice(1);
  }
  sessionStorage.setItem("crumbsList", JSON.stringify(crumbsList));
  next(target);
};
