import req from "@/request.js";

const apiageway = req.getContext().apiageway;
const collaborative = apiageway + "/collaborative";
const consumerservice = req.getContext().consumerservice;
export default {
  //内务人员配置-分页列表
  getInnerServiceList(data) {
    return req.post(
      apiageway +
        "/xrcc-oppein/xrcc/sysProvinceInternalUserConfig/pageByCriteria",
      data
    );
  },
  //内务人员配置-导入配置
  importInnerService(data) {
    return req.post(
      apiageway +
        "/xrcc-oppein/xrcc/sysProvinceInternalUserConfig/importConfig",
      data,
      "multipart/form-data"
    );
  },
  //内务人员配置-导出配置
  exportInnerService(data) {
    return req.get(
      apiageway +
        "/xrcc-oppein/xrcc/sysProvinceInternalUserConfig/exportConfig",
      data,
      "blob"
    );
  },
  //内务人员配置-失效
  invalidInnerService(data) {
    return req.post(
      apiageway +
        "/xrcc-oppein/xrcc/sysProvinceInternalUserConfig/disable/" +
        data.id
    );
  },
  //服务商服务区域-查询
  assignmentRulePage(data) {
    return req.post(
      collaborative + "/serviceProvider/manager/assignmentRule/page",
      data
    );
  },
  //服务商服务区域-导入
  assignmentRuleImport(data) {
    return req.post(
      collaborative + "/serviceProvider/manager/assignmentRule/import",
      data,
      "multipart/form-data"
    );
  },
  //服务商服务区域-导出
  assignmentRuleExport(data) {
    return req.get(
      collaborative + "/serviceProvider/manager/assignmentRule/export",
      data,
      "blob"
    );
  },
  // 服务商服务区域-修改
  assignmentRuleupdate(data) {
    return req.post(
      collaborative + "/serviceProvider/manager/assignmentRule/update",
      data
    );
  },
  //分页查询服务商基础信息表
  managerPage(data) {
    return req.post(collaborative + "/serviceProvider/manager/page", data);
  },
  //创建服务商基础信息表
  managerCreate(data) {
    return req.post(collaborative + "/serviceProvider/manager/create", data);
  },
  //修改服务商基础信息表
  managerUpdate(data) {
    return req.post(collaborative + "/serviceProvider/manager/update", data);
  },
  //根据ID查询服务商基础信息表
  getManagerDetail(data) {
    return req.get(collaborative + "/serviceProvider/manager/" + data.id);
  },
  //批量删除服务商基础信息表
  managerDelete(data) {
    return req.post(collaborative + "/serviceProvider/manager/delete", data);
  },
  //400工单详情
  workorderDetail(id) {
    return req.post(apiageway + "/xrcc-oppein/xrcc/workorder/get/" + id);
  },
  //400工单分页列表
  getAllByWorkOrderPage(data) {
    return req.get(apiageway + "/xrcc-oppein/xrcc/workorder/getAllByWorkOrderPage", data);
  },
  //服务商状态列表
  getAllByServiceProviderStatus(data) {
    return req.get(collaborative + "/serviceProvider/statusMapping/listAll", data);
  },
  //创建服务商状态
  createServiceProviderStatus(data) {
    return req.post(collaborative + "/serviceProvider/statusMapping/create", data);
  },
  // 修改服务商状态
  updateServiceProviderStatus(data) {
    return req.post(collaborative + "/serviceProvider/statusMapping/update", data);
  },
  // 删除服务商状态
  deleteServiceProviderStatus(data) {
    return req.post(collaborative + "/serviceProvider/statusMapping/delete/" + data.id);
  },
  //审计线别列表
  getPriceLine(data) {
    return req.post(consumerservice + "/smallClassifyConfig/pageFindByCriteria", data);
  },
  //创建审计线别
  createPriceLine(data) {
    return req.post(consumerservice + "/smallClassifyConfig/create", data);
  },
  // 修改审计线别
  updatePriceLine(data) {
    return req.post(consumerservice + "/smallClassifyConfig/modify", data);
  },
  // 删除审计线别
  deletePriceLine(data) {
    return req.post(consumerservice + "/smallClassifyConfig/delete", data);
  }
};
