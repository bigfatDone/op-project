/**
 * 营销补贴API
 */
import req from "@/request.js";

const bpmRunTime = req.getContext().bpmRunTime;

export default {
  //发送记录数据-创建
  subsidiesReportSendSave(data) {
    return req.post(bpmRunTime + "/assp/subsidiesReportSend/v1/save", data);
  },
  //发送记录数据-历史发送列表
  subsidiesReportSendListJson(data) {
    return req.post(bpmRunTime + "/assp/subsidiesReportSend/v1/listJson", data);
  },
  //发送记录数据-历史发送详情
  subsidiesReportSendGetJson(query) {
    return req.get(bpmRunTime + "/assp/subsidiesReportSend/v1/getJson", query);
  },
  // 补贴报表
  reportSubsidy(data) {
    return req.post(window.apiageway + "/workflow/report/subsidy", data);
  }
};
