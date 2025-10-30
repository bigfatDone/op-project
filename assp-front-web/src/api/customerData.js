import req from "@/request.js";

const infoFeedback = req.getContext().infoFeedback;
const paramsToFormData = params => {
  var formData = new FormData();
  for (let key in params) {
    formData.append(key, params[key]);
  }
  return formData;
};
export default {
  pageFindByCriteria(params) {
    return req.post(infoFeedback + "/survey/data/pageFindByCriteria", params);
  },
  importData(params) {
    return req.post(
      infoFeedback + "/survey/data/importData",
      paramsToFormData(params),
      "multipart/form-data"
    );
  },
  exportData(data) {
    return req.post(infoFeedback + "/survey/data/export", data, "blob");
  },
  exportDataKq(data) {
    return req.post(infoFeedback + "/survey/data/exportKq", data, "blob");
  },
  validateImport(params) {
    return req.post(
      infoFeedback + "/survey/data/validateImport",
      paramsToFormData(params),
      "multipart/form-data"
    );
  },
  getImportRecord(params) {
    return req.post(
      infoFeedback + "/survey/importRecord/pageFindByCriteria",
      params
    );
  },
  deleteById(id) {
    return req.post(infoFeedback + "/survey/data/deleteById?id=" + id);
  },
  surveyDataRightsPage(params) {
    return req.post(
      infoFeedback + "/surveyDataRights/pageFindByCriteria",
      params
    );
  },
  surveyDataRightsCreate(cmdList) {
    return req.post(infoFeedback + "/surveyDataRights/create", { cmdList });
  },
  surveyDataRightsModify(params) {
    return req.post(infoFeedback + "/surveyDataRights/modify", params);
  },
  surveyDataRightsClose(params) {
    return req.post(infoFeedback + "/surveyDataRights/batch/close", params);
  },
  surveyDataRightsOpen(params) {
    return req.post(infoFeedback + "/surveyDataRights/batch/open", params);
  },
  surveyDataRightsExport(data) {
    return req.post(infoFeedback + "/surveyDataRights/export", data, "blob");
  },
  ossPath() {
    return req.getContext().oss;
  },
  //根据流程实例id查询电子签名id
  getElecSignId(procInstId) {
    return req.get(
      infoFeedback + `/surveyDataRights/${procInstId}/getElecSignId`
    );
  },
  //调查数据管理（系统/同步CY）-分页查询
  syncPageFindByCriteria(params) {
    return req.post(
      infoFeedback + "/survey/data/sync/pageFindByCriteria",
      params
    );
  },
  //调查数据管理（系统/同步CY）-MTDS经销商端导出
  syncExportDataKq(data) {
    return req.post(infoFeedback + "/survey/data/sync/exportKq", data, "blob");
  },
  //调查数据管理（系统/同步CY）-assp集团端导出
  syncExportData(data) {
    return req.post(infoFeedback + "/survey/data/sync/export", data, "blob");
  },
  //调查数据管理（系统/同步CY）-聚合分页查询
  aggrePageFindByCriteria(params) {
    return req.post(
      infoFeedback + "/survey/data/sync/aggre/pageFindByCriteria",
      params
    );
  },
  //调查数据管理（系统/同步CY）-聚合数据导出
  aggreExportData(data) {
    return req.post(
      infoFeedback + "/survey/data/sync/aggre/export",
      data,
      "blob"
    );
  }
};
