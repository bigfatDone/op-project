/**
 * 会议管理接口方法集
 */
import meetingManage from "@/api/meetingManage.js";

const state = {};

const getters = {};

const actions = {
  //获取会议列表
  listJson({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      meetingManage.listJson(params).then(res => {
        resolve(res);
      });
    });
  },
  // 创建编辑会议
  save({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      meetingManage.save(params).then(res => {
        resolve(res);
      });
    });
  },
  publishById({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      meetingManage.publishById(params).then(res => {
        resolve(res);
      });
    });
  },
  showById({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      meetingManage.showById(params).then(res => {
        resolve(res);
      });
    });
  },
  getJson({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      meetingManage.getJson(params).then(res => {
        resolve(res);
      });
    });
  },
  personLists({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      meetingManage.personLists(params).then(res => {
        resolve(res);
      });
    });
  },
  updateOneColumn({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      meetingManage.updateOneColumn(params).then(res => {
        resolve(res);
      });
    });
  },
  remove({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      meetingManage.remove(params).then(res => {
        resolve(res);
      });
    });
  },
  doEndProcessByIdList({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      meetingManage.doEndProcessByIdList(params).then(res => {
        resolve(res);
      });
    });
  },
  excelExport({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      meetingManage.excelExport(params).then(res => {
        resolve(res);
      });
    });
  },
  pageList({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      meetingManage.pageList(params).then(res => {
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
