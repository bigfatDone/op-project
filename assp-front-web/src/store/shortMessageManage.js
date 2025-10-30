/**
 * 短信管理接口方法集
 */
import shortMessageManage from "@/api/shortMessageManage.js";

const state = {};

const getters = {};

const actions = {
  //获取短信模板
  listJson({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      shortMessageManage.listJson(params).then(res => {
        resolve(res);
      });
    });
  },
  // 短信模板（无分页）
  list({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      shortMessageManage.list(params).then(res => {
        resolve(res);
      });
    });
  },
  // 短信记录列表
  messageApplyList({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      shortMessageManage.messageApplyList(params).then(res => {
        resolve(res);
      });
    });
  },
  // 短信发送情况
  listCriteriaQuery({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      shortMessageManage.listCriteriaQuery(params).then(res => {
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
