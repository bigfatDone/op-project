import req from "@/request.js";
import showroom from "@/api/showroom";
const state = {};

const getters = {};

const actions = {
  actionManageList({ commit, state }, data) {
    return new Promise((resolve) => {
      if (data.processKey === "ztcgsqlc") {
        showroom.getViewApplyList(data).then(res => {
          resolve(res);
        })
      } else if (data.processKey === "zttgsqlc") {
        showroom.getGroupApplyList(data).then(res => {
          resolve(res);
        })
      } else {
        showroom.getCostApplyList(data).then(res => {
          resolve(res);
        })
      }
    });
  },
  actionShowroom({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      const ajaxName = params.ajaxName;
      delete params.ajaxName;
      showroom[ajaxName](params.data).then(res => {
        resolve(res);
      });
    });
  },
};

const mutations = {};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
