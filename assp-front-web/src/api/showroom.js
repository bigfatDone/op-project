import req from "@/request.js";

const bpmModel = req.getContext().bpmModel;
const bpmRunTime = req.getContext().bpmRunTime;
const portal = req.getContext().portal;
export default {
  getViewApplyList(data) { // 展厅参观申请单列表
    return req.post(bpmModel + `/assp/ztVisitApplication/v1/queryList `, data)
  },
  getGroupApplyList(data) { // 展厅团购申请单列表
    return req.post(bpmModel + `/assp/ztGroupVisit/v1/queryList `, data)
  },
  getCostApplyList(data) { // 展厅费用申请单列表
    return req.post(bpmModel + `/assp/ztCostApply/v1/queryList `, data)
  },
  excelExportViewApply(data) { // 展厅管理-展厅参观申请单列表-导出
    return req.post(bpmRunTime + "/assp/ztVisitApplication/v1/export", data, "blob");
  },
  excelExportGroupApply(data) { // 展厅管理-展厅团购申请单列表-导出
    return req.post(bpmRunTime + "/assp/ztGroupVisit/v1/export", data, "blob");
  },
  excelExportCostApply(data) { // 展厅管理-展厅费用申请单列表-导出
    return req.post(bpmRunTime + "/assp/ztCostApply/v1/export", data, "blob");
  },
  excelExportViewApplyReport(data) { // 展厅统计报表-展厅参观申请单列表-导出
    return req.post(bpmRunTime + "/assp/ztVisitApplication/v1/exportReport ", data, "blob");
  },
  excelExportGroupApplyReport(data) { // 展厅统计报表-展厅团购申请单列表-导出
    return req.post(bpmRunTime + "/assp/ztGroupVisit/v1/exportReport", data, "blob");
  },
  excelExportCostApplyReport(data) { // 展厅统计报表-展厅费用申请单列表-导出
    return req.post(bpmRunTime + "/assp/ztCostApply/v1/exportReport", data, "blob");
  },
  myShowrommApplyList(data) { // 我的申请列表
    return req.post(bpmRunTime + "/assp/ztVisitApplication/v1/myApplyList", data);
  },
  showroomInternalPersonalDetails(data) { // 展厅使用人员明细-内部员工列表
    return req.post(bpmRunTime + "/assp/ztInternal/v1/list  ", data);
  },
  showroomExternalPersonalDetails(data) { // 展厅使用人员明细-外部员工列表
    return req.post(bpmRunTime + "/assp/ztVisitors/v1/list  ", data);
  },
  showroomInternalPersonalDetailsExport(data) { // 展厅使用人员明细-内部员工列表-导出
    return req.post(bpmRunTime + "/assp/ztInternal/v1/export  ", data, "blob");
  },
  showroomExternalPersonalDetailsExport(data) { // 展厅使用人员明细-外部员工列表-导出
    return req.post(bpmRunTime + "/assp/ztVisitors/v1/export  ", data, "blob");
  },
};
