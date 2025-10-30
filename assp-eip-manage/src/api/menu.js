import menuData from "@/api/mock/menu-data.js";
import store from "@/store";

export default {
  getMenus() {
    return menuData.getMenus();
  },
  getMenuByAlias(alias, cb) {
    let r = null;
    let _menu = store.state.menu.menus;

    _menu.forEach(function(x) {
      if (x.children) {
        if (!r || r.length == 0) {
          r = x.children.filter(m => m.alias == alias);
          if (r && r.length == 1) {
            r[0].parent = x;
          }
        }
      }
    });
    cb(r && r[0]);
  }
};
