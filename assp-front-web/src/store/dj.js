/**
 * 点将接口方法集
 */
import dj from "@/api/dj.js";

const state = {
  marketClassify: [],
  //点将师不可点原因
  cannotStartReason: [
    { key: "1", value: "新人" },
    { key: "2", value: "待调动" },
    { key: "3", value: "待离职" },
    { key: "4", value: "其他" }
  ],
  storeDjsId: ""
};

const getters = {};

const actions = {
  // 校验当前商场是否存在任务有节点为经销商评价的节点
  djCheck({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      dj.djCheck(params).then(res => {
        resolve(res);
      });
    });
  },
  // 获取点将师信息
  getDjsInfo({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      dj.getDjsInfo(params).then(res => {
        resolve(res);
      });
    });
  },
  // 追加评价
  saveDjsComment({ commit, state }, params) {
    return new Promise((resolve, reject) => {
      dj.saveDjsComment(params).then(res => {
        resolve(res);
      });
    });
  },
  // 导出评价
  djsCommentExport({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      dj.djsCommentExport(data).then(res => {
        resolve(res);
      });
    });
  },
  // 根据点将师id和项目上线状态查询服务项目
  djsServiceProject({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      dj.djsServiceProject(data).then(res => {
        resolve(res);
      });
    });
  },
  saveStoreDjsId({ commit, state }, data) {
    commit("setStoreDjsId", data);
  }
};

const mutations = {
  setMarketClassify(state, list) {
    state.marketClassify = list;
  },
  setStoreDjsId(state, id) {
    state.storeDjsId = id;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
