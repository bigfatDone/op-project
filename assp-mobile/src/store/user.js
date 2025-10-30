import uc from "@/api/uc.js";
const state = {
  currentUserDetail: null,
  currentOrgDetail: null,
  orgs: null,
  users: [], //列表数据
  orgData: null,
  pagination: {}, //分页参数
  total: 0, //列表数据总条数
  postData: null,
  postCharge: {},
  postMap: {},
  marketClassify: []
};

const getters = {};

const actions = {
  // 加载当前用户详情
  loadCurrentUserDetail({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.currentUserDetail) {
        resolve(state.currentUserDetail);
        return;
      }
      uc.loadCurrentUser().then(
        data => {
          resolve(data);
          commit("setCurrentUserDetail", data);
          commit("setPostCharge", null);
          commit("setCurrentUserOrg", null);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  //修改密码
  modifyPwd({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      uc.modifyPwd(data, resp => {
        resolve(resp);
      });
    });
  },
  // 获取用户信息
  getCurrent({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.currentUserDetail) {
        resolve(state.currentUserDetail);
        return;
      }
      uc.loadCurrentUser().then(
        data => {
          resolve(data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  // 更新每页下拉显示数据
  setPaginationSize({ commit, state }, size) {
    commit("setPaginationSize", size);
  },
  // 更新第几页
  setPaginationPageNum({ commit, state }, currentPage) {
    commit("setPaginationPageNum", currentPage);
  },
  // 通过组织ID获取用户
  loadUsersByOrgId({ commit, state }, pagination) {
    uc.getUsersByOrgId(pagination, response => {
      commit("setUsers", response.data.rows); //用户数据
      commit("setTotal", response.data.total); //总数据条数
      let pageBean = {
        page: response.data.page,
        pageSize: response.data.pageSize,
        showTotal: "true"
      }; //接口方法返回的pageBean
      commit("setPagination", pageBean); //显示第几页，每页显示多少条
    });
  },
  // 加载当前用户事业部
  loadMarketClassify({ commit, state }) {
    return new Promise(resolve => {
      if (state.marketClassify.length) {
        resolve(state.marketClassify);
        return;
      }
      const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      this.markerClassArr = [];
      uc.getOrgBelongMarketClassifyByOrgId({
        orgId: userInfo.attributes.orgId
      }).then(res => {
        let marketClassify = [];
        res.forEach(item => {
          marketClassify.push(item.orgBelongMarketClassify);
        });
        marketClassify = Array.from(new Set(marketClassify));
        commit("setMarketClassify", marketClassify);
        resolve(marketClassify);
      });
    });
  }
};

const mutations = {
  setCurrentUserDetail(state, data) {
    if (data && data.role && data.role.roleName) {
      data.role = data.role.roleName.split("|");
    }
    state.currentUserDetail = data;
  }, //获取当前主岗位 没有则取第一个岗位
  setPostCharge(state, data) {
    if (data) {
      let setMasterPostId = sessionStorage.getItem(
        state.currentUserDetail.user.id + "-CurPostId"
      );
      for (let item in data) {
        if (setMasterPostId) {
          if (item == setMasterPostId) {
            state.postCharge = {
              post: {
                id: data[item].postId,
                name: data[item].postName,
                code: data[item].postCode
              },
              org: {
                id: data[item].orgId,
                name: data[item].orgName,
                code: data[item].orgCode
              }
            };
            data[item].disabled = true;
            break;
          }
        } else {
          for (let org in state.currentUserDetail.org) {
            if (
              data[item].orgName == state.currentUserDetail.org[org].orgName &&
              data[item].isMaster == "1"
            ) {
              state.postCharge = {
                post: {
                  id: data[item].postId,
                  name: data[item].postName,
                  code: data[item].postCode
                },
                org: {
                  id: data[item].orgId,
                  name: data[item].orgName,
                  code: data[item].orgCode
                }
              };
              data[item].disabled = true;
            } else {
              data[item].disabled = false;
            }
          }
        }
      }
      //如果没有主岗位取第一个
      if (!state.postCharge.post) {
        for (let item in data) {
          state.postCharge = {
            post: {
              id: data[item].postId,
              name: data[item].postName,
              code: data[item].postCode
            },
            org: {
              id: data[item].orgId,
              name: data[item].orgName,
              code: data[item].orgCode
            }
          };
          data[item].disabled = true;
          break;
        }
      }

      state.postMap = data;
    }
  },
  //获取当前主部门 没有则取第一个部门
  setCurrentUserOrg(state, data) {
    if (data) {
      for (let item in data) {
        if (data[item].isMaster == "1") {
          state.currentOrgDetail = {
            id: data[item].orgId,
            name: data[item].orgName,
            code: data[item].orgCode
          };
          break;
        }
      }
      //如果没有主岗位取第一个
      if (!state.postCharge.id) {
        for (let item in data) {
          state.currentOrgDetail = {
            id: data[item].orgId,
            name: data[item].orgName,
            code: data[item].orgCode
          };
          break;
        }
      }
    }
  },
  setOrgs(state, data) {
    state.orgs = data;
  },
  clearOrgs(state) {
    state.orgs = null;
  },
  setUsers(state, users) {
    state.users = users;
  },

  setPagination(state, pagination) {
    state.pagination = pagination;
  },

  setPaginationSize(state, size) {
    state.pagination.pageSize = size;
  },
  setPaginationPageNum(state, currentPage) {
    state.pagination.page = currentPage;
  },
  setTotal(state, total) {
    state.total = total;
  },
  setMarketClassify(state, obj) {
    state.marketClassify = obj;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
