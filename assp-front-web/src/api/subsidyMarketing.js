/**
 * 营销补贴API
 */
import req from "@/request.js";

const bpmRunTime = req.getContext().bpmRunTime;

export default {
  //获取营销补贴关系（无分页）
  shopFlowSelectListJson(data) {
    return req.post(bpmRunTime + "/assp/shopFlowSelect/v1/getAll", data);
  },
  //获取角色对应营销线 https://www.tapd.cn/23181131/prong/stories/view/1123181131001124909
  getClassify(data) {
    return req.get(bpmRunTime + "/assp/subsidyInspector/v1/getClassify", data);
  },
  //获取营销补贴关系（分页）
  shopFlowSelectList(data) {
    return req.post(bpmRunTime + "/assp/shopFlowSelect/v1/listJson", data);
  },
  //获取营销补贴活动列表
  activityCommonLists(data) {
    return req.post(bpmRunTime + "/assp/activityCommon/v1/listJson", data);
  },
  //获取营销补贴活动列表
  getActivityList(data) {
    return req.post(bpmRunTime + "/assp/activityCommon/v1/list", data);
  },
  //获取集团营销补贴活动列表
  subsidiesActivity(data) {
    return req.post(bpmRunTime + "/assp/subsidiesActivity/v1/listJson", data);
  },
  //获取营销补贴活动列表
  subsidiesProjectList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(bpmRunTime + "/assp/subsidiesProject/v1/getList", data)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          } else {
            reject(res);
          }
        });
    });
  },
  // 获取补贴预算
  getSubsidyBudget(data) {
    return new Promise((resolve, reject) => {
      req
        .post(bpmRunTime + "/assp/subsidiesProject/v1/queryBpmConfBudget", data)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          } else {
            reject(res);
          }
        });
    });
  },
  //获取营销补贴活动列表
  getProjectList(data) {
    return req.get(
      bpmRunTime + "/assp/subsidiesFormRule/v1/getRuleFieldList",
      data
    );
  },
  //店面整改流程列表
  updateOneColumn(data) {
    return req.post(
      bpmRunTime + "/assp/activityCommon/v1/updateOneColumn",
      data
    );
  },
  // 营销活动编辑
  editActivityCommon(data) {
    return req.post(bpmRunTime + "/assp/activityCommon/v1/save", data);
  },
  //填报申请明细列表(非批量)
  getDetailList(data) {
    return req.post(
      bpmRunTime +
      "/assp/activityApplyBase/v1/listJson?isBatch=false&isMobile=false",
      data
    );
  },
  //填报申请明细列表(居家匠人)
  getHomeCraftsmanList(data) {
    return req.post(bpmRunTime + "/assp/homeCraftsman/v1/getList", data);
  },
  //填报申请明细列表(可批量操作)
  getDetailListAll(data) {
    return req.post(
      bpmRunTime +
      "/assp/activityApplyBase/v1/listJson?isBatch=true&isMobile=false",
      data
    );
  },
  // 集团营销补贴 填报申请明细列表
  pageFindActiveByFormData(data) {
    return req.post(
      window.apiageway + "/workflow/processInstance/pageFindActiveByFormData",
      data
    );
  },
  // 导出明细
  excelExport(data) {
    return req.post(
      bpmRunTime + "/assp/activityApplyBase/v1/excelExport",
      data,
      "blob"
    );
  },
  // 导出明细（居家匠人）
  excelExportHomeCraftsman(data) {
    return req.post(bpmRunTime + "/assp/homeCraftsman/v1/export", data, "blob");
  },
  // 批量处理任务
  batchComplete(data) {
    return req.post(bpmRunTime + "/runtime/task/v1/batchComplete", data);
  },
  // 根据流程id获取流程节点
  getNodeByDefKey(data) {
    return req.get(bpmRunTime + "/flow/node/v1/getNodeByDefKey", data);
  },
  // 根据流程key获取最新版本流程id
  getBpmDefId(data) {
    return req.get(bpmRunTime + "/flow/def/v1/getBpmDefId", data);
  },
  // 根据流程key获取主流程id
  getMainBpmDefId(data) {
    return req.get(bpmRunTime + "/flow/def/v1/getMainBpmDefId", data);
  },
  // 填报统计报表导出
  applyBaseExport(data) {
    return req.post(
      bpmRunTime + "/assp/activityApplyBase/v1/applyBaseExport",
      data,
      "blob"
    );
  },
  // 填报统计报表
  getActivityApplyBases(data) {
    return req.post(
      bpmRunTime + "/assp/activityApplyBase/v1/getActivityApplyBases",
      data
    );
  },
  // 木门营销补贴填报
  getActivityApplyDoor(data) {
    return req.post(
      bpmRunTime + "/assp/doorSubsidy/v1/getActivityApplyDoor",
      data
    );
  },
  //木门营销补贴报表导出
  doorApplyBaseExport(data) {
    return req.post(
      bpmRunTime + "/assp/doorSubsidy/v1/applyBaseExport",
      data,
      "blob"
    );
  },
  //营销补贴项目信息
  subsidiesProject(data) {
    return req.post(bpmRunTime + "/assp/subsidiesProject/v1/listJson", data);
  },
  //集团营销补贴活动管理-新增、修改
  subsidiesActivitySave(data) {
    return req.post(bpmRunTime + "/assp/subsidiesActivity/v1/save", data);
  },
  //集团营销补贴活动详情
  subsidiesActivityJson(data) {
    return req.get(bpmRunTime + "/assp/subsidiesActivity/v1/getJson", data);
  },
  //删除集团营销补贴活动详情
  subsidiesActivityRemove(ids) {
    return req.remove(
      `${bpmRunTime}/assp/subsidiesActivity/v1/remove?ids=${ids}`
    );
    // return req.remove(bpmRunTime + "/assp/subsidiesActivity/v1/remove?ids=" + ids);
  },
  //切换上下线集团营销补贴活动
  subsidiesActivitySwitchStatus(data) {
    return req.get(
      bpmRunTime + "/assp/subsidiesActivity/v1/switchStatus",
      data
    );
  },
  // 获取项目详情
  getProjectJson(data) {
    return req.get(bpmRunTime + "/assp/subsidiesProject/v1/getJson", data);
  },
  // 项目提交审核
  submitReviewProject(data) {
    return req.post(
      bpmRunTime + "/assp/subsidiesProject/v1/submitReview",
      data
    );
  },
  // 项目审核
  reviewProject(data) {
    return req.post(bpmRunTime + "/assp/subsidiesProject/v1/review", data);
  },
  // 获取事业部
  getPermissionLineCo(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          bpmRunTime + "/assp/subsidiesProject/v1/getPermissionLineCo",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 商场门店信息数据列表
  shopInfoList(data) {
    return req.post(bpmRunTime + "/assp/shopInfoCommon/v1/listJson", data);
  },
  // 导出-店面信息
  exportShopInfo(data) {
    return req.post(
      bpmRunTime + "/assp/shopInfoCommon/v1/export",
      data,
      "blob"
    );
  },
  // 下载模板
  downloadShopInfo(data) {
    return req.get(
      bpmRunTime + "/assp/shopInfoCommon/v1/downloadTemplate",
      data,
      "blob"
    );
  },
  // 导入门店信息
  importShopInfo(data) {
    return req.post(
      bpmRunTime + "/assp/shopInfoCommon/v1/importExcel",
      data,
      "",
      {
        "Content-Type": "	multipart/form-data"
      }
    );
  },
  // 更新商场门店信息数据
  modifyShopInfo(data) {
    return req.post(bpmRunTime + "/assp/shopInfoCommon/v1/save", data);
  },
  // 获取内部需求提报数据列表
  getInternalDemand(data) {
    return req.post(bpmRunTime + "/assp/internalDemand/v1/getList", data);
  },
  // 导出内部需求提报数据列表
  exportInternalDemand(data) {
    return req.post(
      bpmRunTime + "/assp/internalDemand/v1/export",
      data,
      "blob"
    );
  },
  // 获取内部需求事业部 没有事业线返回全部
  getBelongClassifyList(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          bpmRunTime + "/assp/internalDemand/v1/getBelongClassifyList",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 获取内部需求事业部 没有事业线，返回空
  getAuthBelongClassifyList(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          bpmRunTime + "/assp/internalDemand/v1/getAuthBelongClassifyList",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 保存制度草稿表单数据
  setProjectDraftFormJSON(params) {
    return req.post(
      bpmRunTime + "/assp/subsidiesProject/v1/saveFormJson",
      params
    );
  },
  // 获取样品表
  getRectificationDeclareSample(params) {
    return req.post(
      bpmRunTime + "/assp/activityApplyBase/v1/getRectificationDeclareSample",
      params
    );
  },
  // 导出样品表
  importRectificationDeclareSample(params) {
    return req.post(
      bpmRunTime + "/assp/activityApplyBase/v1/exportSample",
      params,
      "blob"
    );
  },
  // 删除制度草稿
  subsidiesProjectRemove(params) {
    return req.remove(bpmRunTime + "/assp/subsidiesProject/v1/remove", params);
  },
  // 根据制度项目id查询bpm配置列表
  getBpmConfListByProjectId(params) {
    return req.get(
      bpmRunTime + "/assp/subsidiesProject/v1/getBpmConfListByProjectId",
      params
    );
  },
  // 获取单个制度的审核记录
  getApproveListById(params) {
    return req.get(
      bpmRunTime + "/assp/subsidiesProject/v1/getApproveListById",
      params
    );
  },
  // 获取制度所有版本审核记录
  getAllApproveListById(params) {
    return req.get(
      bpmRunTime + "/assp/subsidiesProject/v1/getAllApproveListById",
      params
    );
  },
  // 查看所有制度版本
  getSubsidiesProjectList(params) {
    return req.post(
      bpmRunTime + "/assp/subsidiesProject/v1/getSubsidiesProjectList",
      params
    );
  },
  // 活动管理-修改查看范围
  saveAuthority(params) {
    return req.post(
      bpmRunTime + "/assp/subsidiesActivity/v1/saveAuthority",
      params
    );
  },
  // 修改审批人接口
  saveApprover(params) {
    return req.post(
      bpmRunTime + "/assp/subsidiesProject/v1/saveApprover",
      params
    );
  },
  // 分页查询流程异常列表
  pageFindActiveByProcessError(data) {
    return req.post(
      window.apiageway +
        "/workflow/exceptionMonitor/processError/pageFindByCriteria",
      data
    );
  },
  // 分页查询财务结算列表
  pageBpmOrderInfo(data) {
    return req.post(
      window.apiageway +
        "/assp-portal-eureka/assp/subsidiesBpmOrderInfo/v1/listJson",
      data
    );
  },
  // 导出财务结算列表明细
  excelBpmOrderExport(data) {
    return req.post(
      window.apiageway +
        "/assp-portal-eureka/assp/subsidiesBpmOrderInfo/v1/export",
      data,
      "blob"
    );
  },
  // 分页查询展示设计部根据情形取人配置
  subsidiesTepiAuditList(data) {
    return req.post(
      window.apiageway +
        "/assp-portal-eureka/assp/subsidiesTepiAudit/v1/listJson",
      data
    );
  },
  // 新增展示设计部根据情形取人配置
  subsidiesTepiAuditAdd(data) {
    return req.post(
      window.apiageway + "/assp-portal-eureka/assp/subsidiesTepiAudit/v1/save",
      data
    );
  },
  // 查询分销商号码列表
  getDistributorsList(data) {
    return req.post(
      window.apiageway + "/apply/distributors/pageFindByCriteria",
      data
    );
  },
  // 删除分销商号码
  deleteDistributors(data) {
    return req.post(window.apiageway + "/apply/distributors/delete", data);
  },
  // 创建分销商号码
  creatDistributors(data) {
    return req.post(window.apiageway + "/apply/distributors/create", data);
  },
  // 获取商场基础信息
  getmarketDetail(data) {
    return req.post(
      window.apiageway +
        "/ucenterapi/uc/internal/market/listMarketBaseInfoByCon",
      data
    );
  },
  // 导入分销商号码
  importDistributors(data, activityId) {
    return req.post(
      window.apiageway +
        "/apply/distributors/importExcel?activityId=" +
        activityId,
      data,
      "multipart/form-data"
    );
  }
};
