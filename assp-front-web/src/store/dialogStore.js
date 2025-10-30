import dialog from "@/api/dialogApi.js";
import { Message } from "element-ui";
const state = {
  pagination: {},
  rows: [],
  total: 0,
  form: {},
  itemSavestate: {}
};
const getters = {};

const actions = {
  //更新对话框数据
  setDialogData({ commit, state }, data) {
    commit("setDialogData", data);
  },
  getlistJson({ commit, state }, pagination) {
    dialog.getlistJson(pagination, response => {
      let data =
        response.data[pagination.listKey] !== undefined
          ? response.data
          : response.data.data; //兼容不同的接口返回层级
      let dataList =
        data && data[pagination.listKey] !== undefined
          ? data[pagination.listKey]
          : data;
      if (dataList) {
        if (pagination.callBack) {
          pagination.callBack(dataList);
        }
        commit("setTodoRows", dataList); //列表数据
        commit("setTotal", data.total); //总数据条数
        let pageBean = {
          page: data.page || data.current || state.pagination.page,
          pageSize: data.pageSize || data.size || state.pagination.pageSize,
          showTotal: true
        };
        commit("setPagination", pageBean); //显示第几页，每页显示多少条
      } else {
        commit("setTodoRows", []); //列表数据
        commit("setTotal", 0); //总数据条数
      }
    });
  },
  clearPage({ commit, state }) {
    commit("setTodoRows", []); //列表数据
    commit("setTotal", 0); //总数据条数
    commit("setPagination", 1); //显示第几页，每页显示多少条
  },
  //更新每页下拉显示数据
  setPaginationSize({ commit, state }, size) {
    commit("setPaginationSize", size);
  },
  //更新第几页
  setPaginationPageNum({ commit, state }, currentPage) {
    commit("setPaginationPageNum", currentPage);
  },
  getTreeData({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      dialog.getTreeData(data, response => {
        resolve(response.data);
      });
    });
  },
  setPagination({ commit, state }, pagination) {
    console.log(pagination);
    commit("setPagination", pagination);
  }
};

const mutations = {
  setPagination(state, pagination) {
    state.pagination = pagination;
  },
  setTodoRows(state, rows) {
    state.rows = rows;
  },
  setTotal(state, total) {
    state.total = total;
  },
  setPaginationSize(state, size) {
    state.pagination.pageSize = size;
  },
  setPaginationPageNum(state, currentPage) {
    state.pagination.page = currentPage;
  },
  setDialogData(state, data) {
    state.rows = data;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
