import req from "@/request.js";

const bpmModel = req.getContext().bpmModel;
const bpmRunTime = req.getContext().bpmRunTime;
export default {
  relatedProcess(data, cb) {
    //相关流程
    req
      .post(bpmRunTime + `/runtime/instance/v1/relatedProcess`, data)
      .then(response => {
        cb(response);
      });
  },
  myMobileRequest(queryFilter) {
    //我发起的
    return new Promise((resolve, reject) => {
      req
        .post(bpmRunTime + `/runtime/instance/v1/myMobileRequest`, queryFilter)
        .then(
          resp => {
            resolve(resp.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },

  myMobileDraft(queryFilter) {
    //我的草稿
    return new Promise((resolve, reject) => {
      req
        .post(bpmRunTime + `/runtime/instance/v1/myMobileDraft`, queryFilter)
        .then(
          resp => {
            resolve(resp.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },

  getMobileDelegate(queryFilter) {
    //转办代理
    return new Promise((resolve, reject) => {
      req
        .post(bpmRunTime + `/runtime/task/v1/getMobileDelegate`, queryFilter)
        .then(
          resp => {
            resolve(resp.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },

  getMobileTodoList(queryFilter, params) {
    //我的待办
    return new Promise((resolve, reject) => {
      req
        .post(
          bpmRunTime + `/runtime/task/v1/getMobileTodoList`,
          queryFilter,
          {},
          {},
          params
        )
        .then(
          resp => {
            resolve(resp.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },

  getMobileDoneList(queryFilter, _params) {
    //我的已办
    return new Promise((resolve, reject) => {
      req
        .post(
          bpmRunTime + `/runtime/instance/v1/getMobileDoneList`,
          queryFilter,
          {},
          {},
          _params
        )
        .then(
          response => {
            let revokeData = [];
            for (let i = 0; i < response.data.rows.length; i++) {
              if (
                !(
                  response.data.rows[i].status != "running" ||
                  response.data.rows[i].opinionStatus != "agree"
                ) ||
                response.data.rows[i].opinionStatus == "inqu"
              ) {
                response.data.rows[i].revoke = true;
                for (let j = 0; j < revokeData.length; j++) {
                  if (
                    revokeData[j].id == response.data.rows[i].id &&
                    revokeData[j].taskKey == response.data.rows[i].taskKey &&
                    response.data.rows[i].revoke == true
                  ) {
                    response.data.rows[i].revoke = false;
                  }
                }
                revokeData.push(response.data.rows[i]);
              } else {
                response.data.rows[i].revoke = false;
              }
            }

            resolve(response.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },

  myMobileProcess(queryFilter) {
    //流程列表
    return new Promise((resolve, reject) => {
      req
        .post(bpmRunTime + `/runtime/instance/v1/myMobileProcess`, queryFilter)
        .then(
          resp => {
            resolve(resp.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },

  getNoticesList(queryFilter, type, _params) {
    //根据类型获取传阅事项
    return new Promise((resolve, reject) => {
      req
        .post(
          bpmRunTime + `/runtime/task/v1/` + type,
          queryFilter,
          {},
          {},
          _params
        )
        .then(
          resp => {
            resolve(resp.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },

  getNoticeTodoReadList(queryFilter) {
    //我的待阅
    return new Promise((resolve, reject) => {
      req
        .post(
          bpmRunTime + `/runtime/task/v1/getNoticeTodoReadList`,
          queryFilter
        )
        .then(
          resp => {
            resolve(resp.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },

  getNoticeDoneReadList(queryFilter) {
    //我的已阅
    return new Promise((resolve, reject) => {
      req
        .post(
          bpmRunTime + `/runtime/task/v1/getNoticeDoneReadList`,
          queryFilter
        )
        .then(
          resp => {
            resolve(resp.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },

  getMyNoticeReadList(queryFilter) {
    //我的待阅
    return new Promise((resolve, reject) => {
      req
        .post(bpmRunTime + `/runtime/task/v1/getMyNoticeReadList`, queryFilter)
        .then(
          resp => {
            resolve(resp.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },

  getDefById(defId) {
    //获取流程定义信息
    return new Promise((resolve, reject) => {
      req.get(bpmRunTime + `/flow/def/v1/defGet?defId=` + defId).then(
        resp => {
          resolve(resp.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },

  getCurNodeProperties(taskId, defId, instId) {
    //获取当前节点信息
    return new Promise((resolve, reject) => {
      req
        .get(
          bpmRunTime +
            `/runtime/task/v1/getCurNodeProperties?taskId=` +
            taskId +
            "&defId=" +
            defId +
            "&instId=" +
            instId
        )
        .then(
          resp => {
            resolve(resp.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },

  getByRecordInstId(queryFilter) {
    //根据流程实例ID获取阅读记录
    return new Promise((resolve, reject) => {
      req
        .post(
          bpmRunTime + "/runtime/instance/v1/getByRecordInstId",
          queryFilter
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
  //根据流程实例ID、催办人ID获取催办记录
  getUrgrntById(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(bpmRunTime + "/runtime/instance/v1/getUrgrntById", queryFilter)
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
  // 流程key转流程id
  getFlowId(data) {
    return new Promise((resolve, reject) => {
      req.post(bpmRunTime + "/flow/def/v1/listJsonNoAuth", data).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  // 流程关系维护
  getFlowRelation(data) {
    return new Promise((resolve, reject) => {
      req.post(bpmRunTime + "/assp/shopFlowSelect/v1/listJson", data).then(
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
