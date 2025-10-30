const state = {
  yiguiDJTypeList: [],
  storeDjsId: ""
};

const getters = {};

const actions = {
  setYiguiDJTypeList({ commit }, status) {
    commit("changeYiguiDJTypeList", status);
  },
  saveStoreDjsId({ commit, state }, data) {
    commit("setStoreDjsId", data);
  }
};

const mutations = {
  changeYiguiDJTypeList(state, res) {
    state.yiguiDJTypeList = res;
  },
  setStoreDjsId(state, id) {
    state.storeDjsId = id;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
