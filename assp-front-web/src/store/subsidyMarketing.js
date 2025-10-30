/**
 * 营销补贴接口方法集
 */
import subsidyMarketing from "@/api/subsidyMarketing.js";
// import ruleApi from "@/api/rules";

const state = {
  projectDetail: null
};

const getters = {};

const actions = {
  async getProjectList({ rootState }, options) {
    const { formKey, ruleContentKey, dicType } = options;
    let _dic = [];
    if (rootState.ucenterDic.dictObj && rootState.ucenterDic.dictObj[dicType]) {
      const res = await subsidyMarketing.getProjectList({
        formKey: formKey,
        fieldName: ruleContentKey
      });
      if (res.data.status) {
        const resList = res.data.data;
        _dic = rootState.ucenterDic.dictObj[dicType].reduce((prev, next) => {
          if (resList.includes(next.value)) {
            prev.push({
              label: next.label,
              value: next.value
            });
          }
          return prev;
        }, []);
      }
      return _dic;
    }
  },
  setProjectDetail({ commit, state }, data) {
    commit("setProjectDetail", data);
  },
  // 获取角色对应营销线 https://www.tapd.cn/23181131/prong/stories/view/1123181131001124909
  getClassify({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getClassify(data).then(res => {
        resolve(res);
      });
    });
  },
  // 获取营销补贴关系维护
  shopFlowSelectListJson({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.shopFlowSelectListJson(data).then(res => {
        resolve(res);
      });
    });
  },
  // 获取营销补贴关系维护
  shopFlowSelectListJson2({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.shopFlowSelectList(data).then(res => {
        resolve(res);
      });
    });
  },
  // 获取营销补贴列表
  activityCommonLists({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.activityCommonLists(data).then(res => {
        resolve(res);
      });
    });
  },

  // 获取营销补贴列表
  subsidiesActivity({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.subsidiesActivity(data).then(res => {
        resolve(res);
      });
    });
  },
  // 营销补贴删除
  updateOneColumn({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.updateOneColumn(data).then(res => {
        resolve(res);
      });
    });
  },
  // 营销补贴编辑保存
  editActivityCommon({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.editActivityCommon(data).then(res => {
        resolve(res);
      });
    });
  },
  // 获取填报明细列表
  getDetailList({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getDetailList(data).then(res => {
        resolve(res);
      });
    });
  },
  // 获取填报明细列表(可批量操作)
  getDetailListAll({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getDetailListAll(data).then(res => {
        resolve(res);
      });
    });
  },
  // 集团营销补贴 获取填报明细列表
  pageFindActiveByFormData({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.pageFindActiveByFormData(data).then(res => {
        resolve(res);
      });
    });
  },
  // 导出明细
  excelExport({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.excelExport(data).then(res => {
        resolve(res);
      });
    });
  },
  // 导出明细（居家匠人）
  excelExportHomeCraftsman({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.excelExportHomeCraftsman(data).then(res => {
        resolve(res);
      });
    });
  },
  // 批量操作
  batchComplete({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.batchComplete(data).then(res => {
        resolve(res);
      });
    });
  },
  // 根据流程id获取流程节点
  getNodeByDefKey({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getNodeByDefKey(data).then(res => {
        resolve(res);
      });
    });
  },
  // 统计报表导出
  applyBaseExport({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.applyBaseExport(data).then(res => {
        resolve(res);
      });
    });
  },
  // 统计报表
  getActivityApplyBases({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getActivityApplyBases(data).then(res => {
        resolve(res);
      });
    });
  },
  // 木门统计报表
  getActivityApplyDoor({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getActivityApplyDoor(data).then(res => {
        resolve(res);
      });
    });
  },
  // 木门统计报表导出
  doorApplyBaseExport({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.doorApplyBaseExport(data).then(res => {
        resolve(res);
      });
    });
  },
  // 营销补贴项目信息
  subsidiesProject({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.subsidiesProject(data).then(res => {
        resolve(res);
      });
    });
  },
  // 集团营销补贴活动管理-新增、修改
  subsidiesActivitySave({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.subsidiesActivitySave(data).then(res => {
        resolve(res);
      });
    });
  },
  // 集团营销补贴活动详情
  subsidiesActivityJson({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.subsidiesActivityJson(data).then(res => {
        resolve(res);
      });
    });
  },
  // 集团营销补贴活动管理-删除
  subsidiesActivityRemove({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.subsidiesActivityRemove(data).then(res => {
        resolve(res);
      });
    });
  },
  // 集团营销补贴活动管理-切换上下线
  subsidiesActivitySwitchStatus({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.subsidiesActivitySwitchStatus(data).then(res => {
        resolve(res);
      });
    });
  },
  // 获取项目详情
  getProjectJson({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getProjectJson(data).then(res => {
        resolve(res);
      });
    });
  },
  // 提交项目审核 0 -> 1
  submitReviewProject({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.submitReviewProject(data).then(res => {
        resolve(res);
      });
    });
  },
  // 项目审核 1 -> 2 | 3
  reviewProject({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.reviewProject(data).then(res => {
        resolve(res);
      });
    });
  },
  getPermissionLineCo({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getPermissionLineCo(data).then(res => {
        resolve(res);
      });
    });
  },
  getRectificationDeclareSample({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getRectificationDeclareSample(data).then(res => {
        resolve(res);
      });
    });
  },
  importRectificationDeclareSample({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.importRectificationDeclareSample(data).then(res => {
        resolve(res);
      });
    });
  },
  subsidiesProjectRemove({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.subsidiesProjectRemove(data).then(res => {
        resolve(res);
      });
    });
  },
  getBpmConfListByProjectId({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getBpmConfListByProjectId(data).then(res => {
        resolve(res);
      });
    });
  },
  getHomeCraftsmanList({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getHomeCraftsmanList(data).then(res => {
        resolve(res);
      });
    });
  },
  getApproveListById({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getApproveListById(data).then(res => {
        resolve(res);
      });
    });
  },
  getAllApproveListById({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getAllApproveListById(data).then(res => {
        resolve(res);
      });
    });
  },
  getSubsidiesProjectList({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.getSubsidiesProjectList(data).then(res => {
        resolve(res);
      });
    });
  },
  saveAuthority({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.saveAuthority(data).then(res => {
        resolve(res);
      });
    });
  },
  pageFindActiveByProcessError({ commit, state }, data) {
    return new Promise((resolve, reject) => {
      subsidyMarketing.pageFindActiveByProcessError(data).then(res => {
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
