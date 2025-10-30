import req from "@/request.js";
const bpmRunTime = req.getContext().bpmRunTime;
const state = {
  marketClassify: null,
  classifyAndDjType: null, //全部 事业部及点将类型
  allDjType: null,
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
  brandCategorys: {
    "OP-ZZAO": {
      brand: "",
      category: "",
      name: "欧派-制造事业部"
    },
    "OP-JJYP0": {
      brand: "",
      category: "",
      name: "欧派-家居用品"
    },
    "OP-BNS0": {
      brand: "brand_baunis",
      category: "",
      name: "欧派-意大利miform整体家居营销线"
    },
    "OP-RZ0": {
      brand: "brand_oppein",
      category: "category_qiangshi",
      name: "欧派-软装"
    },
    "OP-YG0": {
      brand: "brand_oppein",
      category: "category_yigui",
      name: "欧派-衣柜"
    },
    "OP-CG0": {
      brand: "brand_oppein",
      category: "category_chugui",
      name: "欧派-橱柜"
    },
    "OB-OBL1": {
      brand: "brand_oboli",
      category: "",
      name: "欧派-欧铂丽"
    },
    "OP-DJG1": {
      brand: "",
      category: "",
      name: "整装大家居"
    },
    "OP-MM0": {
      brand: "brand_oboni",
      category: "category_mumen",
      name: "欧铂尼-木门"
    },
    "OP-WY0": {
      brand: "brand_oppein",
      category: "category_weiyu",
      name: "欧派-卫浴"
    },
    "OP-CXFZ0": {
      brand: "",
      category: "",
      name: "欧派-创新发展"
    },
    "OP-YXZNBM": {
      brand: "",
      category: "",
      name: "欧派-营销职能"
    },
    "OP-JSMC0": {
      brand: "brand_oppein",
      category: "category_jinshumenchuang",
      name: "欧铂尼-金属门窗"
    }
  },
  dictObj: null,
  bpmDicObj: null
};

const getters = {};

const actions = {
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
            this.$message.error(res.data.message);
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
      var url = "${ucenterapi}/internal/dict/getDictMapByConToPost";
      let dictTypeList = [
        "ROOT_market_classify",
        "ROOT_MARKETLEVEL",
        "ROOT_AGENT_TYPE",
        "ROOT_brand",
        "ROOT_category"
      ];
      req.post(url, { dictTypeList: dictTypeList }).then(res => {
        if (res.data.status) {
          sessionStorage.setItem("ucenterDic", JSON.stringify(res.data.data));
          resolve(res.data.data);
          commit("mutationDic", res.data.data);
        } else {
          this.$message.error(res.data.message);
          reject(res.data);
        }
      });
    });
  },
  actionLoadBpmDic({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.bpmDicObj) {
        resolve(state.bpmDicObj);
        return;
      }
      let storageDic = sessionStorage.getItem("bpmDic");
      if (storageDic) {
        storageDic = JSON.parse(storageDic);
        resolve(storageDic);
        commit("mutationBpmDic", storageDic);
        return;
      }
      var url = "${portal}/sys/dataDict/v1/getByTypeKeys";
      req.post(url, []).then(res => {
        if (res.data && res.data.status !== false) {
          sessionStorage.setItem("bpmDic", JSON.stringify(res.data));
          resolve(res.data);
          commit("mutationBpmDic", res.data);
        } else {
          this.$message.error("获取字典信息失败");
          reject();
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
      "mutationClassifyAndDjType",
      ajaxUrl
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
  }
};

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
function handleClassifyAndDjtype(commit, state, stateName, mutationName, url) {
  return new Promise((resolve, reject) => {
    if (isCurUser()) {
      if (state[stateName]) {
        resolve(state[stateName]);
        return;
      }
      let storageDic = sessionStorage.getItem(stateName);
      if (storageDic) {
        storageDic = JSON.parse(storageDic);
        resolve(storageDic);
        commit(mutationName, storageDic);
        return;
      }
    }
    req.get(url).then(
      res => {
        if (res.data && res.data.status !== false) {
          actions.getAllDjType({ commit, state }).then(djTypes => {
            let businessLineList = [];
            res.data.data.forEach(item => {
              item.djTypeName = djTypes[item.djType] || item.djType;
              for (let i = 0; i < businessLineList.length; i++) {
                if (item.businessLineId == businessLineList[i].businessLineId) {
                  businessLineList[i].djTypeList.push(item);
                  return;
                }
              }
              businessLineList.push({
                businessLineId: item.businessLineId,
                businessLine: item.businessLine,
                djTypeList: [item]
              });
            });
            sessionStorage.setItem(stateName, JSON.stringify(businessLineList));
            resolve(businessLineList);
            commit(mutationName, businessLineList);
          });
        } else {
          this.$message.error("获取事业部及点将类型失败");
          reject();
        }
      },
      error => {
        reject(error);
      }
    );
  });
}

const mutations = {
  mutationMarketClassify(state, marketClassify) {
    state.marketClassify = marketClassify;
  },
  mutationDic(state, dictObj) {
    state.dictObj = dictObj;
  },
  mutationBpmDic(state, bpmDicObj) {
    state.bpmDicObj = bpmDicObj;
  },
  mutationClassifyAndDjType(state, classifyAndDjType) {
    state.classifyAndDjType = classifyAndDjType;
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
