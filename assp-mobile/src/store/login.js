import uc from "@/api/uc.js";
import req from "@/request.js";

const state = {
  currentUser: null,
  currentPermissionList: null,
  currentMenuList: null,
  currentPositionList: null
};

const getters = {
  hasPermission: state => (key, appCode = "ASSP") => {
    if (state.currentPermissionList && state.currentPermissionList[appCode]) {
      return state.currentPermissionList[appCode].includes(key);
    } else {
      return false;
    }
  }
};

const actions = {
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
  getPermissionList({ commit, state }) {
    return new Promise(resolve => {
      if (state.currentPermissionList) {
        resolve(state.currentPermissionList);
        return;
      }
      uc.getMenuByCurrentUser({
        roleCode: "",
        menuPlatformType: "ASSP,MTDS"
      }).then(res => {
        const _permissionList = {};
        res.value.forEach(item => {
          // 获取权限
          if (item.platformType && !_permissionList[item.platformType]) {
            _permissionList[item.platformType] = [];
          }
          if (
            item.permission &&
            item.permission !== "view" &&
            item.permission !== "DETAILS" &&
            item.platformType
          ) {
            _permissionList[item.platformType].push(item.permission);
          }
        });
        commit("setCurrentPermissionList", _permissionList);
        resolve();
      });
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
  loadCurrentUser({ commit, state, dispatch }, refresh) {
    return new Promise(async (resolve, reject) => {
      // 是否拿state和sessionStorage缓存
      if (!refresh) {
        if (state.currentUser) {
          resolve(state.currentUser);
        }
        let storage = sessionStorage.getItem("currentUser");
        if (storage) {
          storage = JSON.parse(storage);
          commit("setCurrentUser", storage);
          if (storage.loginUserCategory != "IDENTITY_PROXY") {
            await dispatch("getPermissionList");
            dispatch("getUserPositionList");
          }
          resolve(storage);
          return;
        }
      }
      uc.loadCurrentUser().then(
        async user => {
          if (user.status !== false) {
            const classifyData = await uc.getUserBelongClassify();
            if (classifyData.status !== false) {
              user.allBelongClassify = classifyData.data;
            }
            sessionStorage.setItem("currentUser", JSON.stringify(user));
            commit("setCurrentUser", user);
            if (user.loginUserCategory != "IDENTITY_PROXY") {
              await dispatch("getPermissionList");
              dispatch("getUserPositionList");
            }
            resolve(user);
          }
        },
        msg => {
          commit("clearCurrentUser");
          reject(msg);
        }
      );
    });
  },
  clearCurrentUserAction({ commit }) {
    commit("clearCurrentUser");
  }
};

const mutations = {
  setCurrentUser(state, current) {
    state.currentUser = current;
  },
  clearCurrentUser(state) {
    state.currentUser = null;
  },
  setCurrentMenuList(state, list) {
    state.currentMenuList = list;
  },
  setCurrentPermissionList(state, list) {
    state.currentPermissionList = list;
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
