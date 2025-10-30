import req from "@/request.js";
const infoFeedback = req.getContext().infoFeedback;
export default {
  getReportList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/designer/report/pageFindByCriteria", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  exportReportList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/designer/report/export", params, "blob")
        .then(res => {
          // if (res.status) {
          resolve(res.data);
          // }
        });
    });
  },
  adjustLevel(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/designerUserRating/group/adjustLevel", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  adjustHistory(id) {
    return new Promise((resolve, reject) => {
      req
        .get(infoFeedback + "/designerUserRating/listByReportId?reportId=" + id)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  }
};
