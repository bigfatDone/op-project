import uc from "@/api/uc.js";
import store from "@/store/login";
// import utils from "@/utils.js";

const state = {
  currentUserDetail: null
};

const getters = {};

const actions = {
  // 加载当前用户详情
  loadCurrentUserDetail({ commit, state }) {
    // if (Object.keys(state.currentUserDetail).length == 0) {
    if (!state.currentUserDetail) {
      const currentUser = store.state.currentUser;
      if (currentUser && currentUser.account) {
        return new Promise((resolve, reject) => {
          uc.loadCurrentUser().then(resp => {
            resolve(resp);
            commit("setCurrentUserDetail", resp);
          });
        });
      }
    }
  },
  getCurrent({ commit, state }) {
    return new Promise((resolve, reject) => {
      uc.loadCurrentUser().then(resp => {
        resolve(resp);
      });
    });
  }
};

const mutations = {
  setCurrentUserDetail(state, data) {
    if (data && data.role && data.role.roleName) {
      data.role = data.role.roleName.split("|");
    }
    state.currentUserDetail = data;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
