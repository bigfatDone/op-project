import req from "@/request.js";

export default {
  getInstListByFormData(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/workflow/processInstance/pageFindActiveByES`,
          params
        )
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  getInstListByAuthASSP(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.context.portal +
            `/assp/subsidiesProject/v1/pageFindActiveByESAndAuth            `,
          {
            rolePlatformType: "ASSP",
            ...params
          }
        )
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  getInstListByFormDataWithAuth(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/workflow/processInstance/pageFindActiveByESAndAuth`,
          {
            rolePlatformType: "ASSP",
            ...params
          }
        )
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  exportInstListbyAssp(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.context.portal + `/assp/subsidiesProject/v1/listByES`,
          {
            rolePlatformType: "ASSP",
            ...params
          },
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  exportInstList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/workflow/processInstance/export`,
          {
            rolePlatformType: "ASSP",
            ...params
          },
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  exportInstListV2(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/workflow/processInstance/v2/export`,
          {
            rolePlatformType: "ASSP",
            ...params
          },
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  exportInstListV2NoAuth(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/workflow/processInstance/v2/notAuth/export`,
          {
            rolePlatformType: "ASSP",
            ...params
          },
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  exportAsspInstList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/assp-portal-eureka/assp/subsidiesProject/v1/export`,
          {
            rolePlatformType: "ASSP",
            ...params
          },
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  exportProcInstDuration(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/assp-portal-eureka/assp/subsidiesProject/v1/exportProcInstDuration`,
          {
            rolePlatformType: "ASSP",
            ...params
          },
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  getMasterVersionProcessActivity(modelKey) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            `/workflow/model/getMasterVersionProcessActivity/${modelKey}`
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
  getListProcessDefKey(modelKey) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/workflow/model/listProcessDefKey/${modelKey}`)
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
  getDetailByTaskId(id, type = "PC") {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/workflow/task`, {
          id: id,
          type: type
        })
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
  getReadDetailById(id, type = "PC") {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/workflow/task/toReadTask/detail`, {
          id: id,
          type: type
        })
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
  getToReadList(userId) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/workflow/task/page/toRead`, {
          handleUserId: userId,
          pageNo: 1,
          pageSize: 50
        })
        .then(rep => {
          resolve(rep.data);
      });
    });
  },
  listCreatorToReadTask(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/workflow/task/toReadTask/listCreatorToReadTask`,
          params
        )
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(rep);
          }
        });
    });
  },
  getMassOperationNodeList(flowKey) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            `/workflow/model/getPermitBatchApllyProcessActivity/` +
            flowKey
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
  massOperatie(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/workflow//task/batch/apply`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  getTaskDetail(params) {
    return new Promise((resolve, reject) => {
      req.get(window.apiageway + "/workflow/task", params).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  getFormAndProcessInstanceExtendInfo(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + "/workflow/task/formAndProcessInstanceExtendInfo",
          params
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
  getInstDataDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + "/workflow/processInstance/detail", params)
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
  getInstDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + "/workflow/processInstance/history", params)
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
      req.get(window.apiageway + "/workflow/task/page/todo", data).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  getPageActiveListByEs(data) {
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
  exportSubsidiesProject(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/assp-portal-eureka/assp/subsidiesProject/v1/ty/export",
          data,
          "blob"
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
  shopFlowSelectList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/assp-portal-eureka/assp/shopFlowSelect/v1/listJson",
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
  // 无权限接口
  getFlowInstListByEs(data) {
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
  // 有权限接口
  getWorkFlowInstListByMongo(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/workflow/processInstance/v2/pageFindActiveAndAuth",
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
  getInstanceMongoAgg(data) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/workflow/processInstance/mongoAgg", data)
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
  getAllInstanceMongoAgg(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/workflow/processInstance/mongoAgg/bpm/stats",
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
  listBatchStop(data) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/workflow/processInstance/stop/batch", data)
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
  getSpecialApplyList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/specialApply/pageFindByCriteria",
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
  specialApplyexport(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/specialApply/export",
          data,
          "blob"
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
  getChangeSizeList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/gaizApply/pageFindByCriteria",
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
  changeSizeExport(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/gaizApply/export",
          data,
          "blob"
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
  getPhenomTree(data) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + "/consumerservice/specialApply/getPhenomTree",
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
  getIdentityUserList(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/identityUser/pageFindByCriteria",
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
  getResponseTree(data) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + "/consumerservice/specialApply/getResponseTree",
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
  editIdentityUser(data) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/consumerservice/identityUser/modify", data)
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
  exportIdentityUser(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/identityUser/export",
          data,
          "blob"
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
  toActivateUser(data) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/ucenterapi/identityProxy/activate", data)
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
  toDisableUser(data) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/ucenterapi/identityProxy/disable", data)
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
  // 查询puma是否有流程定义
  getPumaFlowDef(flowCode) {
    return new Promise((resolve, reject) => {
      req
        .post(
          `${window.apiageway}/workflow/process/processDefinition/pageFindByCriteria`,
          { keyword: flowCode }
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
  getStandardOrder(data) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/assp-portal-eureka/assp/standardOrder/v1/listJson",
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
  }
};
