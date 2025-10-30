import uc from "@/api/uc.js";
import req from "@/request.js";

const state = {
  currentUser: null,
  currentPermissionList: null,
  currentMenuList: null,
  currentPositionList: null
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
  async getPermissionList({ commit, state, dispatch }, key) {
    if (state.currentPermissionList) {
      return state.currentPermissionList;
    }
    const res = await uc.getMenuByCurrentUser({
      roleCode: "asspDefault",
      menuPlatformType: "ASSP,MTDS,ASSP_CS"
    });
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
    await dispatch("menu/getSyncMenus", _menuList, { root: true });
    commit("setCurrentPermissionList", _permissionList);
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
          localStorage.removeItem("currentUser");
          sessionStorage.removeItem("currentUser");
          sessionStorage.removeItem("crumbsList");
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
  async loadCurrentUser({ commit, state, dispatch }) {
    if (state.currentUser) {
      await dispatch("getPermissionList");
      return state.currentUser;
    }
    const resList = await Promise.all([
      uc.loadCurrentUser(),
      uc.getUserBelongClassify()
    ]).catch(msg => {
      commit("clearCurrentUser");
    });
    const [userData, classifyData] = resList;
    let userInfo = null;

    if (userData.status !== false) {
      userInfo = userData;
    }
    if (classifyData.status !== false) {
      userInfo.allBelongClassify = classifyData.data;
    }
    sessionStorage.setItem("currentUser", JSON.stringify(userInfo));
    commit("setCurrentUser", userInfo);
    dispatch("getUserPositionList");
    await dispatch("getPermissionList");
    return userData;
  }
};

const mutations = {
  setCurrentUser(state, current) {
    localStorage.setItem("currentUser", JSON.stringify(current));
    state.currentUser = current;
  },
  clearCurrentUser(state) {
    state.currentUser = null;
  },
  setCurrentPermissionList(state, list) {
    state.currentPermissionList = list;
  },
  setCurrentMenuList(state, list) {
    state.currentMenuList = list;
  },
  setUserPositionList(state, list) {
    state.currentPositionList = list;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
