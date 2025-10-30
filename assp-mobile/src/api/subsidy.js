// import utils from "@third-part/hotent-ui/src/utils.js";
import req from "@/request.js";
// const portal = req.getContext().portal;
const bpmRunTime = req.getContext().bpmRunTime;

export default {
  getActiveReport(data) {
    return new Promise((resolve, reject) => {
      req.post(bpmRunTime + "/assp/activityCommon/v1/list", data).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  getMyReportPrcord(data) {
    return new Promise((resolve, reject) => {
      req.post(bpmRunTime + "/assp/activityApplyBase/v1/listPage", data).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  getMarketReportPrcord(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          bpmRunTime +
            "/assp/activityApplyBase/v1/listJson?isBatch=false&isMobile=true",
          data
        )
        .then(
          response => {
            resolve(response.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },
  getSubsidyList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(bpmRunTime + "/assp/activityCommon/v1/getSubsidyList", data)
        .then(
          response => {
            resolve(response.data);
          },
          error => {
            reject(error);
          }
        );
    });
  }
};
