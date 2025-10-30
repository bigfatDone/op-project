const state = {
  currentChartDomes: null
};
const getters = {
  currentChartDomes: state => state.currentChartDomes
};
const mutations = {
  SET_CURRENT_CHART_DOMES(state, currentChartDomes) {
    state.currentChartDomes = currentChartDomes;
  }
};
const actions = {
  setCurrentChartDomes({ commit, state }, data) {
    commit("SET_CURRENT_CHART_DOMES", data);
  }
};
export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
