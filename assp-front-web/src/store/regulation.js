/**
 * 集团制度接口方法集
 */
import regulation from "@/api/regulation.js";

const state = {};

const getters = {};

const actions = {
  // 导出明细
  signReport({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      regulation.signReport(data).then(res => {
        resolve(res);
      });
    });
  },
  // 导出明细
  notSignReport({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      regulation.notSignReport(data).then(res => {
        resolve(res);
      });
    });
  }
};

const mutations = {};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
