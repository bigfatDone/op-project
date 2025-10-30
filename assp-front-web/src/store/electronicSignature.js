const state = {
  sealsList: [],
  storePoiList: []
};
const getters = {};

const actions = {
  saveSealsList({ commit, state }, data) {
    commit("changeSealsList", data);
  },
  saveStorePoiList({ commit, state }, data) {
    commit("changeStorePoiList", data);
  }
};

const mutations = {
  changeSealsList(state, data) {
    state.sealsList = data;
  },
  changeStorePoiList(state, data) {
    state.storePoiList = data;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
