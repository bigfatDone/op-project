import req from "@/request.js";
const bpmRunTime = req.getContext().bpmRunTime;

export default {
  getMarketActiveReport(data) {
    return new Promise((resolve, reject) => {
      req
        .post(bpmRunTime + "/assp/subsidiesActivity/v1/activityFillList", data)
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
  getMarketActiveDetail(data) {
    return new Promise((resolve, reject) => {
      req.get(bpmRunTime + "/assp/subsidiesActivity/v1/getJson", data).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  hashAuthority(data) {
    return new Promise((resolve, reject) => {
      req
        .get(bpmRunTime + "/assp/subsidiesActivity/v1/hashAuthority", data)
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
  addMarketsToAuthority(data) {
    return new Promise((resolve, reject) => {
      req
        .get(
          bpmRunTime + "/assp/subsidiesActivity/v1/addMarketsToAuthority",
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
  getTodoList(data) {
    return new Promise((resolve, reject) => {
      req.post(window.apiageway + "/workflow/task/page/todo", data).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  getDraftList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/workflow/process/processDraft/pageFindByCriteria",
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
  deleteProcessDraft(params) {
    return new Promise((resolve, reject) => {
      req
        .remove(
          window.apiageway + `/workflow/process/deleteProcessDraft/${params.id}`
        )
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  stopProcessDraft(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/workflow/processInstance/stop/${params.id}`)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  getAllTodoList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/assp-portal-eureka/runtime/task/v1/getMobileSubsidyTodoList",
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
  getSubsidyFillList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/assp-portal-eureka/assp/subsidiesProject/v1/getSubsidyFillList",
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
  pageFindActiveByESAndAuth(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/assp-portal-eureka/assp/subsidiesProject/v1/ty/pageFindActiveByESAndAuth",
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
  removeWfmsDraft(data) {
    return new Promise((resolve, reject) => {
      req
        .remove(
          window.apiageway +
            "/assp-portal-eureka/runtime/instance/v1/remove?ids=" +
            data.ids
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
  getInstanceDetail(data) {
    return new Promise((resolve, reject) => {
      req.get(window.apiageway + "/workflow/processInstance/detail", data).then(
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
