/**
 * 集团制度API
 */
import req from "@/request.js";

const bpmRunTime = req.getContext().bpmRunTime;

export default {
  // 导出明细
  signReport(data) {
    return req.get(
      bpmRunTime + "/assp/institution/v1/signReport/export",
      data,
      "blob"
    );
  },
  // 导出明细
  notSignReport(data) {
    return req.get(
      bpmRunTime + "/assp/institution/v1/notSignReport/export",
      data,
      "blob"
    );
  }
};
