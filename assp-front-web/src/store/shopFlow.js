/**
 * 店面流程接口方法集
 */
import flow from "@/api/shopFlow.js";

const state = {};

const getters = {};

const actions = {
  //获取店面流程列表
  getAllDmzgRecord({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      flow.getAllDmzgRecord(params).then(res => {
        resolve(res);
      });
    });
  },
  // 查看店面流程详情
  getJson({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      flow.getJson(params).then(res => {
        resolve(res);
      });
    });
  },
  getShopCheckRecord({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      flow.getShopCheckRecord(params).then(res => {
        resolve(res);
      });
    });
  },
  //下架样品库
  downListJson({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      flow.downListJson(params).then(res => {
        resolve(res);
      });
    });
  },
  //上架样品库
  upListJson({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      flow.upListJson(params).then(res => {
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
