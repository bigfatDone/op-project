const state = {
  taskDetail: {},
  projectDetail: {}
};
const getters = {};

const actions = {
  saveTaskDetail({ commit, state }, data) {
    commit("saveTaskDetail", data);
  },
  saveProjectDetail({ commit, state }, data) {
    commit("saveProjectDetail", data);
  }
};

const mutations = {
  saveTaskDetail(state, data) {
    state.taskDetail = data;
  },
  saveProjectDetail(state, data) {
    state.projectDetail = data;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
