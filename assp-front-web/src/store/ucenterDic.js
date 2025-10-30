import req from "@/request.js";
import uc from "@/api/uc";
import { Message } from "element-ui";
import utils from "@/utils.js";
const bpmRunTime = req.getContext().bpmRunTime;
const state = {
  dictObj: null,
  bpmDicObj: null,
  djsinfoParams: null,
  provinceObj: null,
  lineTree: null,
  marketClassify: null,
  mainClassifyAndDjType: null, //主部门 事业部及点将类型
  myClassifyAndDjType: null, //主部门及授权部门 事业部及点将类型
  myClassifyAndDjType1: null, //授权部门 事业部及点将类型（事业线管理员优先）
  myClassifyAndDjType2: null, //不限制主部门 事业部及点将类型
  classifyAndDjType: null, //全部 事业部及点将类型
  BPMClassifyAndDjType: null, //BPM 事业部及点将类型
  BPMMainClassifyAndDjType: null, //BPM 主部门事业部及点将类型
  allDjType: null,
  BSClassify: [], //快速建店所有事业线
  BSMyClassify: [], //快速建店相关事业线
  BSMyOrgClassify: [], //快速建店相关线别
  infoFeedbackClassify: [],
  infoFeedbackInfoManageClassify: [],
  mainstreamNodeList: null, //快速建店主流节点
  tributaryNodeList: null, //快速建店支流节点
  allChannelList: [],
  curMarketClassify: [
    "OP-ZZAO",
    "OP-JJYP0",
    "OP-CXFZ0",
    "OP-YXZNBM",
    "OP-BNS0",
    "OP-RZ0",
    "OP-YG0",
    "OP-CG0",
    "OB-OBL1",
    "OP-MM0",
    "OP-WY0",
    "OP-DJG1",
    "OP-OBN0",
    "OP-JSMC0",
    "OP-YXZCZX",
    "OP-JPDQ"
  ],
  otherMarketClassify: [
    {
      id: "8888888888888888888", //写死的随便的id
      parentId: "e9b2476a38fc4af1a62ac3a0f5168e1c", //parentId固定为这个
      value: "OP-CXFZ0",
      label: "欧派创新发展事业部",
      code: "ROOT_market_classify_OP-OBN0",
      type: "ROOT_market_classify",
      description: "",
      sort: 140,
      platformType: "UCENTER",
      remarks: "",
      extendAttr1: null,
      extendAttr2: null,
      extendAttr3: null,
      effective: 1,
      children: null
    },
    {
      id: "11111111111111111111111",
      parentId: "e9b2476a38fc4af1a62ac3a0f5168e1c",
      value: "OP-YXZNBM",
      label: "营销职能部门",
      code: "ROOT_market_classify_OP-YXZNBM",
      type: "ROOT_market_classify",
      description: "",
      sort: 140,
      platformType: "UCENTER",
      remarks: "",
      extendAttr1: null,
      extendAttr2: null,
      extendAttr3: null,
      effective: 1,
      children: null
    },
    {
      id: "222222222222222222222",
      parentId: "e9b2476a38fc4af1a62ac3a0f5168e1c",
      value: "OP-JJYP0",
      label: "家居用品部门",
      code: "ROOT_market_classify_OP-JJYP0",
      type: "ROOT_market_classify",
      description: "",
      sort: 140,
      platformType: "UCENTER",
      remarks: "",
      extendAttr1: null,
      extendAttr2: null,
      extendAttr3: null,
      effective: 1,
      children: null
    }
  ]
};

const getters = {};

const actions = {
  loadAllChannelList({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.allChannelList.length) {
        resolve(state.allChannelList);
        return;
      }
      var url =
        window.apiageway +
        "/ucenter/api/ucenter/dictConfigure/getDictChannelHierarchyConfigureTreeList.json";
      req.get(url, {}).then(res => {
        if (res.data.status) {
          let allChannelList = [];
          if (res.data.data && res.data.data.length) {
            res.data.data.forEach(item => {
              if (item.children && item.children.length) {
                item.children.forEach(it => {
                  if (it.children && it.children.length) {
                    it.children.forEach(i => {
                      if (i.channelCode) {
                        i.channelId = i.id;
                        allChannelList.push(i);
                      }
                    });
                  }
                });
              }
            });
          }
          commit("mutationAllChannelList", allChannelList);
          resolve(allChannelList);
        } else {
          Message.error(res.data.message);
          reject(false);
        }
      });
    });
  },
  loadMarketClassify({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      if (state.marketClassify) {
        resolve(state.marketClassify);
        return;
      }
      let storageDic = sessionStorage.getItem("marketClassify");
      if (storageDic) {
        storageDic = JSON.parse(storageDic);
        resolve(storageDic);
        commit("mutationMarketClassify", storageDic);
        return;
      }
      actions.allClassifyAndDjType({ commit, state }, data).then(classify => {
        let curMarketClassify = [];
        if (classify && classify.length) {
          curMarketClassify = classify.map(item => {
            return item.businessLineId;
          });
        } else {
          curMarketClassify = state.curMarketClassify;
        }
        var url = bpmRunTime + "/assp/ucenterController/v1/getBelongClassify";
        req.get(url, { includeLine: curMarketClassify.join(",") }).then(res => {
          if (res.data.status) {
            sessionStorage.setItem(
              "marketClassify",
              JSON.stringify(res.data.data)
            );
            resolve(res.data.data);
            commit("mutationMarketClassify", res.data.data);
          } else {
            Message.error(res.data.message);
            reject(res.data);
          }
        });
      });
    });
  },
  actionLoadDic({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.dictObj) {
        resolve(state.dictObj);
        return;
      }
      let storageDic = sessionStorage.getItem("ucenterDic");
      if (storageDic) {
        storageDic = JSON.parse(storageDic);
        resolve(storageDic);
        commit("mutationDic", storageDic);
        return;
      }
      var url = "${ucenterapi}/internal/dict/selectDictMapByCon";
      let dictTypeList = [
        "ROOT_market_classify",
        "ROOT_MARKETLEVEL",
        "ROOT_AGENT_TYPE",
        "ROOT_brand",
        "ROOT_category",
        "ROOT_MARKET_POST_TYPE",
        "ROOT_ASSP_ad_subsidy_project",
        "ROOT_ASSP_market_subsidy_project",
        "ROOT_ASSP_decoration_sample_subsidy_project",
        "ROOT_ASSP_common_subsidy_project",
        "ROOT_ASSP_special_project",
        "ROOT_ASSP_designer_level_business_line",
        "ROOT_PHYSICAL_SHOP_TYPE",
        "ROOT_SHOP_ATTRIBUTE",
        "ROOT_COOPERATION_TYPE",
        "ROOT_DECORATE_TYPE",
        "ROOT_SHOP_MANAGEMENT_MODEL_TYPE",
        "ROOT_SHOP_LOCATION",
        "ROOT_SHOP_AGENT_TYPE",
        "ROOT_K3_CUSTOMER_CHANNEL",
        "ROOT_CUSTOMER_NATURE",
        "ROOT_SYSTEM_IDENTITY"
      ];
      req.post(url, { dictTypeList: dictTypeList }).then(res => {
        if (res.data.status) {
          sessionStorage.setItem("ucenterDic", JSON.stringify(res.data.data));
          resolve(res.data.data);
          commit("mutationDic", res.data.data);
        } else {
          Message.error(res.data.message);
          reject(res.data);
        }
      });
    });
  },
  actionLoadBpmDic({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (!isEmptyObject(state.bpmDicObj)) {
        resolve(state.bpmDicObj);
        return;
      }
      let storageDic = sessionStorage.getItem("bpmDic");
      if (storageDic) {
        storageDic = JSON.parse(storageDic);
        if (!isEmptyObject(storageDic)) {
          resolve(storageDic);
          commit("mutationBpmDic", storageDic);
          return;
        }
      }
      var url = "${portal}/sys/dataDict/v1/getByTypeKeys";
      req.post(url, []).then(res => {
        if (res.data && !isEmptyObject(res.data) && res.data.djlx) {
          sessionStorage.setItem("bpmDic", JSON.stringify(res.data));
          resolve(res.data);
          commit("mutationBpmDic", res.data);
        } else {
          if (!utils.noAuthFn()) {
            Message.error("获取字典信息失败，请刷新页面重试!");
          }
          reject(res);
        }
      });
    });
  },
  actionDjsinfoParams({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      if (state.djsinfoParams && state.djsinfoParams.id) {
        if (data && data.id && data.id != state.djsinfoParams.id) {
          sessionStorage.setItem("mutationDjsinfoParams", JSON.stringify(data));
          commit("mutationDjsinfoParams", data);
          resolve(data);
        } else {
          sessionStorage.setItem(
            "mutationDjsinfoParams",
            JSON.stringify(state.djsinfoParams)
          );
          resolve(state.djsinfoParams);
        }
      } else {
        if (data && data.id) {
          sessionStorage.setItem("mutationDjsinfoParams", JSON.stringify(data));
        } else {
          let temp = sessionStorage.getItem("mutationDjsinfoParams");
          data = JSON.parse(temp);
        }
        commit("mutationDjsinfoParams", data);
        resolve(data);
      }
    });
  },
  actionLoadProvince({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.provinceObj) {
        resolve(state.provinceObj);
        return;
      }
      let storageProvince = sessionStorage.getItem("provinceObj");
      if (storageProvince) {
        storageProvince = JSON.parse(storageProvince);
        resolve(storageProvince);
        commit("mutationProvince", storageProvince);
        return;
      }
      req
        .get("${ucenterapi}/internal/region/getRegionListByPid?regionPid=1")
        .then(res => {
          if (res.data.status) {
            sessionStorage.setItem(
              "provinceObj",
              JSON.stringify(res.data.data)
            );
            resolve(res.data.data);
            commit("mutationProvince", res.data.data);
          } else {
            Message.error(res.data.message);
            reject(res.data);
          }
        });
    });
  },
  actionLoadLineTree({ commit, state }, classify) {
    let classifyArr = [];
    if (classify && typeof classify === "string") {
      classifyArr = [classify.toLocaleUpperCase()];
    } else if (classify && Array.isArray(classify)) {
      classifyArr = classify.map(item => item.toLocaleUpperCase());
    }
    return new Promise((resolve, reject) => {
      if (state.lineTree) {
        const filterTree = state.lineTree.filter(item =>
          classifyArr.includes(item.belongMarketClassify)
        );
        resolve(filterTree);
        return;
      }
      uc.getLineTreeList().then(res => {
        if (res) {
          commit("mutationSetLineTree", res);
          const filterTree = state.lineTree.filter(item =>
            classifyArr.includes(item.belongMarketClassify)
          );
          resolve(filterTree);
        } else {
          resolve([]);
        }
      });
    });
  },
  //获取事业部及点将类型
  allClassifyAndDjType({ commit, state }, data) {
    let ajaxUrl =
      "${portal}/assp/flowSelect/v1/getAllDjTypeOrg?dataDisplayed=1";
    if (data) {
      ajaxUrl += "&filterOrgClassify=true";
    }
    return handleClassifyAndDjtype(
      commit,
      state,
      "classifyAndDjType",
      ajaxUrl,
      1
    );
  },
  //获取全部点将类型
  getAllDjType({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.allDjType) {
        resolve(state.allDjType);
        return;
      }
      let storageDic = sessionStorage.getItem("allDjType");
      if (storageDic) {
        storageDic = JSON.parse(storageDic);
        resolve(storageDic);
        commit("mutationAllDjType", storageDic);
        return;
      }
      req
        .get("${portal}/sys/dataDict/v1/getByTypeKeyForComBo?typeKey=djlx")
        .then(
          response => {
            var allDjTypeList = response.data;
            var djTypes = {};
            allDjTypeList.forEach(item => {
              djTypes[item.key] = item.name;
            });
            sessionStorage.setItem("allDjType", JSON.stringify(djTypes));
            resolve(djTypes);
            commit("mutationAllDjType", djTypes);
          },
          error => {
            reject(error);
          }
        );
    });
  },
  mainClassifyAndDjType({ commit, state }) {
    return handleClassifyAndDjtype(
      commit,
      state,
      "mainClassifyAndDjType",
      "${portal}/assp/flowSelect/v1/getAuthDjTypeOrg?authType=main"
    );
  },
  myClassifyAndDjType({ commit, state }, type) {
    let url = "${portal}/assp/flowSelect/v1/getAuthDjTypeOrg";
    let stateName = "myClassifyAndDjType2";
    if (type) {
      if (type[0] && type[1]) {
        url += "?authType=main&roleType=marketClassifyManager";
        stateName = "myClassifyAndDjType";
      } else if (type[0]) {
        url += "?authType=main";
        stateName = "mainClassifyAndDjType";
      } else if (type[1]) {
        url += "?roleType=marketClassifyManager";
        stateName = "myClassifyAndDjType1";
      }
    }
    return handleClassifyAndDjtype(commit, state, stateName, url);
  },
  BPMClassifyAndDjType({ commit, state }, type) {
    let url = "${portal}/assp/flowSelect/v1/getBpmAuthDjTypeOrg";
    let stateName = "BPMClassifyAndDjType";
    if (type && type[0]) {
      url += "?authType=main";
      stateName = "BPMMainClassifyAndDjType";
    }
    return handleClassifyAndDjtype(commit, state, stateName, url);
  },
  actionMainstreamNodeList({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.mainstreamNodeList) {
        resolve(state.mainstreamNodeList);
        return;
      }
      var url =
        "${ucenterapi}/dict/getDictListByTypeToMTDS?type=ROOT_ASSP_node_code_library_mainstream";
      req.get(url).then(res => {
        if (res && res.data && res.data.data) {
          resolve(res.data.data);
          commit("mutationGeneral", {
            data: res.data.data,
            stateName: "mainstreamNodeList"
          });
        } else {
          Message.error(res.data.message);
          reject(res.data);
        }
      });
    });
  },
  actionTributaryNodeList({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.tributaryNodeList) {
        resolve(state.tributaryNodeList);
        return;
      }
      var url =
        "${ucenterapi}/dict/getDictListByTypeToMTDS?type=ROOT_ASSP_node_code_library_tributary";
      req.get(url).then(res => {
        if (res && res.data && res.data.data) {
          resolve(res.data.data);
          commit("mutationGeneral", {
            data: res.data.data,
            stateName: "tributaryNodeList"
          });
        } else {
          Message.error(res.data.message);
          reject(res.data);
        }
      });
    });
  },
  getBSClassify({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.BSClassify.length) {
        resolve(state.BSClassify);
        return;
      }
      let storageDic = sessionStorage.getItem("BSClassify");
      if (storageDic) {
        storageDic = JSON.parse(storageDic);
        if (storageDic.length) {
          resolve(storageDic);
          commit("mutationGeneral", {
            data: storageDic,
            stateName: "BSClassify"
          });
          return;
        }
      }
      req
        .post("${ssms}/projectTemplateApp/pageFindByCriteria", {
          pageNo: 1,
          pageSize: 500
        })
        .then(
          res => {
            const list =
              res && res.data && res.data.data ? res.data.data.records : [];
            let BSClassify = [],
              classifyList = [];
            list.forEach(item => {
              if (classifyList.indexOf(item.belongMarketClassify) == -1) {
                classifyList.push(item.belongMarketClassify);
                BSClassify.push(item);
              }
            });
            sessionStorage.setItem("BSClassify", JSON.stringify(BSClassify));
            resolve(BSClassify);
            commit("mutationGeneral", {
              data: BSClassify,
              stateName: "BSClassify"
            });
          },
          error => {
            reject(error);
          }
        );
    });
  },
  getBSMyClassify({ commit, state }, queryType) {
    return new Promise((resolve, reject) => {
      // if (state.BSMyClassify && state.BSMyClassify.length) {
      //   resolve(state.BSMyClassify);
      //   return;
      // }
      var url = "${ssms}/authority/getAuthBelongClassifyList?type=" + queryType;
      req.get(url).then(res => {
        if (res && res.data && res.data.status) {
          resolve(res.data.data);
          // commit("mutationGeneral", {
          //   data: res.data.data,
          //   stateName: "BSMyClassify"
          // });
        } else {
          Message.error(res.data.message);
          reject(res.data);
        }
      });
    });
  },
  getBSMyOrgClassify({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.BSMyOrgClassify && state.BSMyOrgClassify.length) {
        resolve(state.BSMyOrgClassify);
        return;
      }
      const user = sessionStorage.getItem("currentUser");
      if (!user) {
        resolve([]);
        return;
      }
      const userId = JSON.parse(user).id;
      var url =
        "${ucenterapi}/internal/line/selectAllManageLineListByAccountId?includeDel=true&accountId=" +
        userId;
      req.get(url).then(res => {
        if (res && res.data && res.data.status) {
          resolve(res.data.data);
          commit("mutationGeneral", {
            data: res.data.data,
            stateName: "BSMyOrgClassify"
          });
        } else {
          Message.error(res.data.message);
          reject(res.data);
        }
      });
    });
  },
  getInfoFeedbackClassify({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.infoFeedbackClassify.length) {
        resolve(state.infoFeedbackClassify);
        return;
      }
      let storageDic = sessionStorage.getItem("infoFeedbackClassify");
      if (storageDic) {
        storageDic = JSON.parse(storageDic);
        if (storageDic.length) {
          resolve(storageDic);
          commit("mutationGeneral", {
            data: storageDic,
            stateName: "infoFeedbackClassify"
          });
          return;
        }
      }
      req
        .post("${infoFeedback}/activityInstanceWorkflowRela/page", {
          pageNo: 1,
          pageSize: 500
        })
        .then(
          res => {
            const list =
              res && res.data && res.data.data ? res.data.data.records : [];
            let infoFeedbackClassify = [],
              classifyList = [];
            list.forEach(item => {
              if (classifyList.indexOf(item.belongMarketClassify) == -1) {
                classifyList.push(item.belongMarketClassify);
                infoFeedbackClassify.push(item);
              }
            });
            sessionStorage.setItem(
              "infoFeedbackClassify",
              JSON.stringify(infoFeedbackClassify)
            );
            resolve(infoFeedbackClassify);
            commit("mutationGeneral", {
              data: infoFeedbackClassify,
              stateName: "infoFeedbackClassify"
            });
          },
          error => {
            reject(error);
          }
        );
    });
  },
  getInfoFeedbackInfoManageClassify({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.infoFeedbackInfoManageClassify.length) {
        resolve(state.infoFeedbackInfoManageClassify);
        return;
      }
      let storageDic = sessionStorage.getItem("infoFeedbackInfoManageClassify");
      if (storageDic) {
        storageDic = JSON.parse(storageDic);
        if (storageDic.length) {
          resolve(storageDic);
          commit("mutationGeneral", {
            data: storageDic,
            stateName: "infoFeedbackInfoManageClassify"
          });
          return;
        }
      }
      req
        .post("${infoFeedback}/info/rela/pageFindByCriteria", {
          pageNo: 1,
          pageSize: 500
        })
        .then(
          res => {
            const list =
              res && res.data && res.data.data ? res.data.data.records : [];
            let infoFeedbackInfoManageClassify = [],
              classifyList = [];
            list.forEach(item => {
              if (classifyList.indexOf(item.belongMarketClassify) == -1) {
                classifyList.push(item.belongMarketClassify);
                infoFeedbackInfoManageClassify.push(item);
              }
            });
            sessionStorage.setItem(
              "infoFeedbackInfoManageClassify",
              JSON.stringify(infoFeedbackInfoManageClassify)
            );
            resolve(infoFeedbackInfoManageClassify);
            commit("mutationGeneral", {
              data: infoFeedbackInfoManageClassify,
              stateName: "infoFeedbackInfoManageClassify"
            });
          },
          error => {
            reject(error);
          }
        );
    });
  }
};
function isEmptyObject(obj) {
  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      return false;
    }
  }
  return true;
}
function isCurUser() {
  var userInfo = sessionStorage.getItem("currentUser");
  if (!userInfo) return false;
  userInfo = JSON.parse(userInfo);
  var curUserId = sessionStorage.getItem("curUserId");
  if (!curUserId || userInfo.userId != curUserId) {
    sessionStorage.setItem("curUserId", userInfo.userId);
    return false;
  }
  return true;
}
function handleClassifyAndDjtype(commit, state, stateName, url, type) {
  return new Promise((resolve, reject) => {
    if (state[stateName]) {
      resolve(state[stateName]);
      return;
    }
    if (type) {
      //是否缓存
      let storageDic = sessionStorage.getItem(stateName);
      if (storageDic) {
        storageDic = JSON.parse(storageDic);
        resolve(storageDic);
        commit("mutationGeneral", { data: storageDic, stateName });
        return;
      }
    }
    req.get(url).then(
      res => {
        if (res.data && res.data.status) {
          actions.getAllDjType({ commit, state }).then(djTypes => {
            let businessLineList = [];
            var allDjTypes = res.data.data || [];
            //判断是否事业部管理员
            var userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
            let roleList = userInfo ? userInfo.authorities : [];
            let isAdmin = false,
              isClassifyManager = false;
            roleList.forEach(item => {
              if ("marketClassifyManager" == item.authority) {
                isClassifyManager = true;
              } else if (
                ["asspAdmin", "asspSysAdmin", "asspGroupAdmin"].indexOf(
                  item.authority
                ) != -1
              ) {
                isAdmin = true;
              }
            });
            if (isClassifyManager && !isAdmin) {
              let hasCG = false,
                hasWY = false;
              allDjTypes.forEach(item => {
                if (item.businessLineId == "OP-CG0") {
                  hasCG = true;
                } else if (item.businessLineId == "OP-WY0") {
                  hasWY = true;
                }
              });
              if (hasCG && !hasWY) {
                allDjTypes.push({
                  businessLine: "欧派卫浴营销线",
                  businessLineId: "OP-WY0",
                  djType: "PXDJ"
                });
                allDjTypes.push({
                  businessLine: "欧派卫浴营销线",
                  businessLineId: "OP-WY0",
                  djType: "ZDYXDJ"
                });
              }
            }
            allDjTypes.forEach(item => {
              item.djTypeName = djTypes[item.djType] || item.djType;
              item.key = item.djType;
              item.name = item.djTypeName;
              for (let i = 0; i < businessLineList.length; i++) {
                if (item.businessLineId == businessLineList[i].businessLineId) {
                  businessLineList[i].djTypeList.push(item);
                  return;
                }
              }
              businessLineList.push({
                businessLineId: item.businessLineId,
                businessLine: item.businessLine,
                belongMarketClassify: item.businessLineId,
                name: item.businessLine,
                djTypeList: [item]
              });
            });
            sessionStorage.setItem(stateName, JSON.stringify(businessLineList));
            resolve(businessLineList);
            commit("mutationGeneral", { data: businessLineList, stateName });
          });
        } else {
          Message.error("获取事业部及点将类型失败，请刷新页面重试!");
          reject(res);
        }
      },
      error => {
        reject(error);
      }
    );
  });
}

const mutations = {
  mutationAllChannelList(state, allChannelList) {
    state.allChannelList = allChannelList;
  },
  mutationMarketClassify(state, marketClassify) {
    state.marketClassify = marketClassify;
  },
  mutationDic(state, dictObj) {
    state.dictObj = dictObj;
  },
  mutationBpmDic(state, bpmDicObj) {
    state.bpmDicObj = bpmDicObj;
  },
  mutationDjsinfoParams(state, djsinfoParams) {
    state.djsinfoParams = djsinfoParams;
  },
  mutationProvince(state, provinceObj) {
    state.provinceObj = provinceObj;
  },
  mutationSetLineTree(state, lineTree) {
    state.lineTree = lineTree;
  },
  mutationClassifyAndDjType(state, classifyAndDjType) {
    state.classifyAndDjType = classifyAndDjType;
  },
  mutationBPMClassifyAndDjType(state, BPMClassifyAndDjType) {
    state.BPMClassifyAndDjType = BPMClassifyAndDjType;
  },
  mutationMainClassifyAndDjType(state, mainClassifyAndDjType) {
    state.mainClassifyAndDjType = mainClassifyAndDjType;
  },
  mutationMyClassifyAndDjType(state, myClassifyAndDjType) {
    state.myClassifyAndDjType = myClassifyAndDjType;
  },
  mutationGeneral(state, param) {
    state[param.stateName] = param.data;
  },
  mutationAllDjType(state, allDjType) {
    state.allDjType = allDjType;
  }
};

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations
};
