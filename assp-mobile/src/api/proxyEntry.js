import req from "@/request.js";

export default {
  createFlowForm(data) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/apply/defaultFormHandler/create", data)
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
  startFlow(data) {
    return new Promise((resolve, reject) => {
      req.post(window.apiageway + "/workflow/process/start", data).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  getFlowKey(flowKey) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            `/workflow/model/getMasterVersionProcessDefId/${flowKey}`,
          {}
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
  getInitForm(data) {
    return new Promise((resolve, reject) => {
      req.get(window.apiageway + "/workflow/process/formHtml", data).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  getDistributorsList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/apply/distributors/pageFindByCriteria", data)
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
  getActiveList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/workflow/processInstance/v2/pageFindActive",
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
  getCategoryTreeList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/apply/category/listFindByCriteria", data)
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
  getActivityClassify(id) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            `/assp-portal-eureka/assp/activityCommon/v1/getDetail?id=${id}`,
          {}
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
};
