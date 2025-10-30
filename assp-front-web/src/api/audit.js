import req from "@/request.js";

export default {
  getDicfromUc(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/ucenterapi/internal/dict/getDictListByConToPost`,
          params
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
  getAuditReport(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/assp-portal-eureka/assp/auditReport/v1/listJson`,
          params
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
  addAuditReportRemark(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/assp-portal-eureka/assp/auditReport/v1/save`,
          params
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
  getAuditReportData(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/assp-portal-eureka/assp/auditReportData/v1/listJson`,
          params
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
  getAuditInstConfigList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/assp-portal-eureka/assp/auditInstConfig/v1/getList`,
          params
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
  getAuditInstConfigDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            `/assp-portal-eureka/assp/auditInstConfig/v1/getDetail`,
          params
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
  getAuditDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            `/assp-portal-eureka/assp/auditInstConfig/v1/getJson`,
          params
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
  getAuditInstRuleList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/assp-portal-eureka/assp/auditInstRule/v1/list`,
          params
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
  executeCompare(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/assp-portal-eureka/assp/auditInstConfig/v1/executeCompare`,
          params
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
  configReview(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/assp-portal-eureka/assp/auditInstConfig/v1/review`,
          params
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
  exportRuleTemplate(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            `/assp-portal-eureka/assp/auditInstRule/v1/exportTemplate`,
          params,
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  importRuleExcel(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/assp-portal-eureka/assp/auditInstRule/v1/importExcel`,
          params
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
  exportRule(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + `/assp-portal-eureka/assp/auditInstRule/v1/export`,
          params,
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  deleterAuditInstConfig(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            `/assp-portal-eureka/assp/auditInstConfig/v1/delete`,
          params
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
  saveAuditInstConfig(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/assp-portal-eureka/assp/auditInstConfig/v1/save`,
          params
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
  getListByProjectKey(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/assp-portal-eureka/assp/auditInstConfig/v1/listJson`,
          params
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
  exportAuditReportData(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/assp-portal-eureka/assp/auditReportData/v1/export`,
          params,
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  exportSubsidyException(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/assp-portal-eureka/assp/subsidiesProject/v1/exportException`,
          params,
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  }
};
