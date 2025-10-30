/**
 * 会议管理API
 */
import req from "@/request.js";

const qrCodeManage = req.getContext().bpmRunTime;
export default {
  //客户推广表列表
  listJson(data) {
    return req.post(
      qrCodeManage + "/investment/opCustomerPromoter/v1/listJson",
      data
    );
  },
  // 新增或修改客户推广表（无id：新增，有id修改）
  listSave(data) {
    return req.post(
      qrCodeManage + "/investment/opCustomerPromoter/v1/save",
      data
    );
  },
  // 删除客户推广表记录(软删)
  listDelete(data) {
    return req.remove(
      qrCodeManage + "/investment/opCustomerPromoter/v1/deleted",
      data
    );
  },
  // 批量导入客户推广人
  excelImport(data) {
    return req.post(
      qrCodeManage + "/investment/opCustomerPromoter/v1/excelImport",
      data
    );
  }
};
