/**
 * 会议管理接口方法集
 */
import qrCodeManage from "@/api/qrCodeManage.js";

const state = {};

const getters = {};

const actions = {
  //获取会议列表
  listJson({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      qrCodeManage.listJson(params).then(res => {
        resolve(res);
      });
    });
  },
  // 新增或修改客户推广表（无id：新增，有id修改）
  listSave({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      qrCodeManage.listSave(params).then(res => {
        resolve(res);
      });
    });
  },
  // 删除客户推广表记录(软删)
  listDelete({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      qrCodeManage.listDelete(params).then(res => {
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
