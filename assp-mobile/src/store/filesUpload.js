const state = {
  isShowProgressLoading: false,
  fileUploadType: "",
  isToGoBack: true,
  fileQty: {},
  maxFileQty: {}
};

const getters = {};

const actions = {
  setIsShowProgressLoading({ commit }, status) {
    commit("changeIsShowProgressLoading", status);
  },
  setFileUploadType({ commit }, fileUploadType) {
    commit("changeFileUploadType", fileUploadType);
  },
  setIsToGoBack({ commit }, status) {
    commit("changeIsToGoBack", status);
  },
  setFileQty({ commit }, key) {
    commit("changeFileQty", key);
  },
  setMaxFileQty({ commit }, key) {
    commit("changeMaxFileQty", key);
  }
};

const mutations = {
  changeIsShowProgressLoading(state, res) {
    state.isShowProgressLoading = res;
  },
  changeFileUploadType(state, res) {
    state.fileUploadType = res;
  },
  changeIsToGoBack(state, res) {
    state.isToGoBack = res;
  },
  changeFileQty(state, key) {
    const keyArr = key.split("-");
    state.fileQty[keyArr[0]] = Number(keyArr[1]);
  },
  changeMaxFileQty(state, key) {
    const keyArr = key.split("-");
    state.maxFileQty[keyArr[0]] = Number(keyArr[1]);
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
