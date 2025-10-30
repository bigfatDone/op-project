/**
 * 衣柜店面样品信息接口方法集
 */
import yiguiShopSample from "@/api/yiguiShopSample.js";

const state = {
  projectDetail: null
};

const getters = {};

const actions = {
  setProjectDetail({ commit, state }, data) {
    commit("setProjectDetail", data);
  },
  // 店面信息管理
  shopInfoList({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      yiguiShopSample.shopInfoList(data).then(res => {
        resolve(res);
      });
    });
  },
  // 整改记录
  listByCon({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      yiguiShopSample.listByCon(data).then(res => {
        resolve(res);
      });
    });
  },
  // 样品信息
  viewSample({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      yiguiShopSample.viewSample(data).then(res => {
        resolve(res);
      });
    });
  },
  // 导出店面信息
  excelExport({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      yiguiShopSample.excelExport(data).then(res => {
        resolve(res);
      });
    });
  },

  // 导出整改记录
  changeExcelExport({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      yiguiShopSample.changeExcelExport(data).then(res => {
        resolve(res);
      });
    });
  },
  // 获取店面类型
  getShopType({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      yiguiShopSample.getShopType(data).then(res => {
        resolve(res);
      });
    });
  },
  shopChangSave({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      yiguiShopSample.shopChangSave(data).then(res => {
        resolve(res);
      });
    });
  },
  changeRemove({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      yiguiShopSample.changeRemove(data).then(res => {
        resolve(res);
      });
    });
  },
  mtdsExport({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      yiguiShopSample.mtdsExport(data).then(res => {
        resolve(res);
      });
    });
  },
  sampleUpdate({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      yiguiShopSample.sampleUpdate(data).then(res => {
        resolve(res);
      });
    });
  },
  sampleExport({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      yiguiShopSample.sampleExport(data).then(res => {
        resolve(res);
      });
    });
  },
  isCreatChange({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      yiguiShopSample.isCreatChange(data).then(res => {
        resolve(res);
      });
    });
  }
};

const mutations = {
  setProjectDetail(state, data) {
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
