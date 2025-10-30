import flow from "@/api/flow.js";
import uc from "@/api/uc";
import req from "@/request.js";
import { Notify } from "vant";

const state = {
  oftenFlowList: [],
  copyOftenFlowList: [],
  hasAuthFlowList: [],
  completeInit: false,
  classifyFlowRelation: [],
  getClassifyFlowRelationTime: 0,
  flowClassifyCode: "",
  isShowShopSelectError: false
};

const getters = {};

const actions = {
  //获取我的常用流程
  getMyOftenFlowdw({ commit }) {
    flow.getMyOftenFlow(data => {
      commit("setOftenFlow", data);
    });
  },
  //添加/删除常用流程
  signOftenFlow({ commit }, tag) {
    commit("signOftenFlow", tag);
  },
  //初始化常用流程设置页面数据
  initOftenFlowManageData({ commit }, data) {
    flow.getHasAuthFlowList(data.filter, resp => {
      commit("initOftenFlowManageData", { init: data.init, list: resp });
    });
  },
  //保存常用流程设置
  saveOftenFlow({ commit }, data) {
    return new Promise(resolve => {
      flow.saveOftenFlow(data, resp => {
        Notify({
          type: "success",
          duration: 1500,
          message: "保存常用流程成功",
          onClose: function() {
            if (resp.state) {
              commit("updateOftenFlow");
            }
            resolve(resp);
          }
        });
      });
    });
  },
  getClassifyFlowRelation({ rootState }, data) {
    return new Promise(resolve => {
      let activityType = data ? data.activityType : undefined;
      let type = data ? data.type : undefined;
      // if (state.classifyFlowRelation.length && (state.getClassifyFlowRelationTime + 3600000) > new Date().getTime()) return
      let classifyList = [];
      const { currentUser } = rootState.login;
      uc.getOrgBelongMarketClassifyByOrgId({
        orgId: currentUser.attributes.orgId
      }).then(res => {
        classifyList = res.map(item => {
          return {
            classify: item.orgBelongMarketClassify,
            classifyName: item.orgBelongMarketClassifyName,
            classifyEnterArr: []
          };
        });
        // 加上 家品及电器产品配套供应中心 部门
        classifyList.push({
          classify: "OP-JPDQ",
          classifyName: "家品及电器产品配套供应中心",
          classifyEnterArr: []
        });
        if (!classifyList.length) return;
        flow
          .getFlowRelation({
            pageBean: { page: 1, pageSize: 100, total: 0 },
            querys: [
              {
                property: "TYPE",
                value: type,
                group: "main",
                operation: "EQUAL",
                relation: "AND"
              }
            ]
          })
          .then(res => {
            if (!res.rows.length) return;
            let classifyEnter = res.rows;
            const businessTypeMap = {
              1: "营销补贴",
              2: "申报填报",
              3: "稽核填报",
              4: "广告补贴",
              5: "装修补贴",
              6: "促销物料",
              7: "样品补贴",
              8: "其他补贴",
              9: "装修/样品补贴",
              10: "卖场补贴",
              11: "通用补贴(集团)",
              12: "通用补贴(经销商)",
              13: "调整补贴",
              14: "特批申请"
            };
            classifyList.forEach(item => {
              classifyEnter.forEach(it => {
                if (activityType !== undefined) {
                  if (
                    it.businessOnlineId === item.classify &&
                    it.processType === activityType
                  ) {
                    const hadCode = item.classifyEnterArr.find(
                      x => x.code === it.businessType
                    );
                    if (!hadCode) {
                      item.classifyEnterArr.push({
                        title: businessTypeMap[it.businessType],
                        code: it.businessType,
                        enterArr: []
                      });
                    }
                  }
                } else {
                  if (it.businessOnlineId === item.classify) {
                    const hadCode = item.classifyEnterArr.find(
                      x => x.code === it.businessType
                    );
                    if (!hadCode) {
                      item.classifyEnterArr.push({
                        title: businessTypeMap[it.businessType],
                        code: it.businessType,
                        enterArr: []
                      });
                    }
                  }
                }
              });
            });
            classifyList.forEach(item => {
              classifyEnter.forEach(it => {
                if (it.businessOnlineId === item.classify) {
                  item.classifyEnterArr.forEach(i => {
                    if (activityType !== undefined) {
                      if (
                        i.code === it.businessType &&
                        it.processType === activityType
                      ) {
                        i.enterArr.push({
                          img: req.getContext().oss + it.coverPicture,
                          title: it.flowDefName,
                          code: it.flowDefKey,
                          classify: it.businessOnlineId,
                          reportType: it.businessType,
                          flow: it.flowDefKey
                        });
                      }
                    } else {
                      if (i.code === it.businessType) {
                        i.enterArr.push({
                          img: req.getContext().oss + it.coverPicture,
                          title: it.flowDefName,
                          code: it.flowDefKey,
                          classify: it.businessOnlineId,
                          reportType: it.businessType,
                          flow: it.flowDefKey
                        });
                      }
                    }
                  });
                }
              });
            });
            // commit("setClassifyFlowRelation", classifyList);
            resolve(classifyList);
          });
      });
    });
  },
  getMarketClassifyFlowRelation({ rootState }, data) {
    return new Promise(resolve => {
      let activityType = data ? data.activityType : undefined;
      let type = data ? data.type : undefined;
      let classifyList = [];
      const { currentUser } = rootState.login;
      uc.getOrgBelongMarketClassifyByOrgId({
        orgId: currentUser.attributes.orgId
      }).then(res => {
        classifyList = res.map(item => {
          return {
            classify: item.orgBelongMarketClassify,
            classifyName: item.orgBelongMarketClassifyName,
            classifyEnterArr: []
          };
        });
        if (!classifyList.length) return;
        flow
          .getFlowRelation({
            pageBean: { page: 1, pageSize: 100, total: 0 },
            querys: [
              {
                property: "TYPE",
                value: type,
                group: "main",
                operation: "EQUAL",
                relation: "AND"
              }
            ]
          })
          .then(res => {
            if (!res.rows.length) return;
            let classifyEnter = res.rows;
            const businessTypeMap = {
              1: "营销补贴",
              2: "申报填报",
              3: "稽核填报",
              4: "广告补贴",
              5: "装修补贴",
              6: "促销物料",
              7: "样品补贴",
              8: "其他补贴",
              9: "装修/样品补贴",
              10: "卖场补贴",
              11: "通用补贴(集团)",
              12: "通用补贴(经销商)",
              13: "调整补贴",
              14: "特批申请"
            };
            classifyList.forEach(item => {
              classifyEnter.forEach(it => {
                if (activityType !== undefined) {
                  if (
                    it.businessOnlineId === item.classify &&
                    it.processType === activityType
                  ) {
                    const hadCode = item.classifyEnterArr.find(
                      x => x.code === it.businessType
                    );
                    if (!hadCode) {
                      item.classifyEnterArr.push({
                        title: businessTypeMap[it.businessType],
                        code: it.businessType,
                        enterArr: []
                      });
                    }
                  }
                } else {
                  if (it.businessOnlineId === item.classify) {
                    const hadCode = item.classifyEnterArr.find(
                      x => x.code === it.businessType
                    );
                    if (!hadCode) {
                      item.classifyEnterArr.push({
                        title: businessTypeMap[it.businessType],
                        code: it.businessType,
                        enterArr: []
                      });
                    }
                  }
                }
              });
            });
            classifyList.forEach(item => {
              classifyEnter.forEach(it => {
                if (it.businessOnlineId === item.classify) {
                  item.classifyEnterArr.forEach(i => {
                    if (activityType !== undefined) {
                      if (
                        i.code === it.businessType &&
                        it.processType === activityType
                      ) {
                        i.enterArr.push({
                          img: req.getContext().oss + it.coverPicture,
                          title: it.flowDefName,
                          code: it.flowDefKey,
                          classify: it.businessOnlineId,
                          reportType: it.businessType,
                          flow: it.flowDefKey
                        });
                      }
                    } else {
                      if (i.code === it.businessType) {
                        i.enterArr.push({
                          img: req.getContext().oss + it.coverPicture,
                          title: it.flowDefName,
                          code: it.flowDefKey,
                          classify: it.businessOnlineId,
                          reportType: it.businessType,
                          flow: it.flowDefKey
                        });
                      }
                    }
                  });
                }
              });
            });
            resolve(classifyList);
          });
      });
    });
  },
  setFlowClassifyCode({ commit }, classifyCode) {
    commit("changeFlowClassifyCode", classifyCode);
  },
  setIsShowShopSelectErrorCode({ commit }, status) {
    commit("changeIsShowShopSelectErrorCode", status);
  }
};

const mutations = {
  setOftenFlow(state, data) {
    state.oftenFlowList = data.rows;
  },
  //添加或删除常用流程。是常用流程则移除。不是常用流程则添加。
  signOftenFlow(state, tag) {
    let data = JSON.parse(JSON.stringify(state.hasAuthFlowList));
    let isAdd = false;
    for (var i = 0, d; (d = data[i++]); ) {
      for (var j = 0, f; (f = d.flowList[j++]); ) {
        if (f.defKey == tag.defKey) {
          f.isAdd = !f.isAdd;
          isAdd = f.isAdd;
          break;
        }
      }
    }
    if (isAdd) {
      state.copyOftenFlowList.push({ defKey: tag.defKey, name: tag.name });
    } else {
      state.copyOftenFlowList.splice(state.copyOftenFlowList.indexOf(tag), 1);
    }
    state.hasAuthFlowList = data;
  },
  //初始化常用流程设置页面数据。1，复制首页我的常用流程数据，用于设置页面显示和管理。2，在流程列表中标记已有的常用流程
  initOftenFlowManageData(state, data) {
    let oftenFlowIds = [];
    let setFlowList = state.oftenFlowList;
    if (!data.init) {
      setFlowList = state.copyOftenFlowList;
    }
    for (var i = 0, f; (f = setFlowList[i++]); ) {
      oftenFlowIds.push(f.defKey);
    }
    for (var i = 0, d; (d = data.list[i++]); ) {
      if (d.icon) {
        d.icon = JSON.parse(d.icon);
        d.icon.color = "color:" + d.icon.color;
      }
      for (var j = 0, f; (f = d.flowList[j++]); ) {
        if (oftenFlowIds.indexOf(f.defKey) > -1) {
          f.isAdd = true;
        }
      }
    }
    if (data.init) {
      state.copyOftenFlowList = JSON.parse(JSON.stringify(state.oftenFlowList));
    }
    state.hasAuthFlowList = data.list;
    state.completeInit = true;
  },
  //常用流程设置保存成功后。将首页的常用流程更新为和设置页面的常用流程一致
  updateOftenFlow(state) {
    state.oftenFlowList = state.copyOftenFlowList;
  },
  setClassifyFlowRelation(state, data) {
    state.classifyFlowRelation = data;
    state.getClassifyFlowRelationTime = new Date().getTime();
  },
  changeFlowClassifyCode(state, data) {
    state.flowClassifyCode = data;
  },
  changeIsShowShopSelectErrorCode(state, status) {
    state.isShowShopSelectError = status;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
