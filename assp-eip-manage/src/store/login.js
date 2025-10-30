import uc from "@/api/uc.js";
import req from "@/request.js";

const state = {
  currentUser: null,
  currentPermissionList: null
};

const getters = {
  // 操作权限兼容MTDS和ASSP
  hasPermission: state => (key, appCode) => {
    if (appCode === undefined) {
      appCode = "ASSP";
    }
    if (Array.isArray(appCode)) {
      return appCode.some(code => {
        return state.currentPermissionList[code] !== undefined
          ? state.currentPermissionList[code].includes(key)
          : false;
      });
    } else if (
      state.currentPermissionList &&
      state.currentPermissionList[appCode]
    ) {
      return state.currentPermissionList[appCode].includes(key);
    } else {
      return false;
    }
  }
};

const actions = {
  getPermissionList({ commit, state, dispatch }, key) {
    return new Promise((resolve, reject) => {
      if (state.currentPermissionList) {
        resolve(state.currentPermissionList);
        return;
      }
      uc.getMenuByCurrentUser({
        roleCode: "asspDefault",
        menuPlatformType: "ASSP,MTDS,ASSP_CS"
      }).then(res => {
        const _permissionList = {};
        const _menuList = [];
        res.value.forEach(item => {
          // 获取权限
          if (item.platformType && !_permissionList[item.platformType]) {
            _permissionList[item.platformType] = [];
          }
          // 获取按钮权限
          if (
            item.permission &&
            item.permission !== "view" &&
            item.permission !== "DETAILS" &&
            item.platformType
          ) {
            _permissionList[item.platformType].push(item.permission);
          }
        });
        res.value.forEach(item => {
          // 获取菜单
          // 过滤剩下菜单显示，有参数，或者有链接的
          if (
            item.isShow === 1 &&
            ((item.param !== null && item.param !== "") || item.href !== "")
          ) {
            _menuList.push(item);
          }
        });
        // dispatch("menu/getSyncMenus", _menuList, { root: true });
        commit("setCurrentPermissionList", _permissionList);
        resolve();
      });
      resolve();
    });
  },
  getUserPositionList({ commit, state }, key) {
    return new Promise((resolve, reject) => {
      if (state.currentPositionList) {
        resolve(state.currentPositionList);
        return;
      }
      uc.getUserPositionList({
        userId: state.currentUser.id
      }).then(res => {
        const positionList = res;
        commit("setUserPositionList", positionList);
        resolve(positionList);
      });
    });
  },
  loginByPrincipal({ commit, state }, principal) {
    return new Promise((resolve, reject) => {
      uc.authentication(
        principal,
        user => {
          sessionStorage.setItem("currentUser", JSON.stringify(user));
          commit("setCurrentUser", user);
          resolve();
        },
        msg => {
          commit("clearCurrentUser");
          reject(msg);
        }
      );
    });
  },
  validAndCompletedCurrent({ commit, state }, token) {
    return new Promise((resolve, reject) => {
      if (state.currentUser) {
        resolve();
      } else {
        const user = sessionStorage.getItem("currentUser");
        if (user) {
          commit("setCurrentUser", JSON.parse(user));
          resolve();
        } else if (token) {
          uc.basicSso(
            token,
            user => {
              sessionStorage.setItem("currentUser", JSON.stringify(user));
              commit("setCurrentUser", user);
              resolve();
            },
            () => {
              reject();
            }
          );
        } else {
          reject();
        }
      }
    });
  },
  logoutAndCleanUp({ commit, state }) {
    return new Promise((resolve, reject) => {
      req.get(window.apiageway + "/oauth/logout").then(res => {
        if (res.data.status) {
          sessionStorage.removeItem("currentUser");
          commit("clearCurrentUser");
          commit("user/setCurrentUserDetail", null, { root: true });
          commit("user/setCurrentUserOrg", null, { root: true });
          resolve(res.data);
        } else {
          reject(res.data.message);
        }
      });
    });
  },
  loadCurrentUser({ commit, state, dispatch }) {
    return new Promise(async (resolve, reject) => {
      if (state.currentUser) {
        await dispatch("getPermissionList");
        resolve();
      }
      uc.loadCurrentUser().then(
        async user => {
          sessionStorage.setItem("currentUser", JSON.stringify(user));
          commit("setCurrentUser", user);
          await dispatch("getPermissionList");
          resolve();
        },
        msg => {
          commit("clearCurrentUser");
          reject(msg);
        }
      );
    });
  }
};

const mutations = {
  setCurrentPermissionList(state, list) {
    state.currentPermissionList = list;
  },
  setUserPositionList(state, list) {
    state.currentPositionList = list;
  },
  setCurrentUser(state, current) {
    state.currentUser = current;
  },
  clearCurrentUser(state) {
    state.currentUser = null;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
