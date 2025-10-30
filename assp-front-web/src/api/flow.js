import req from "@/request.js";
import { Message } from "element-ui";

const bpmModel = req.getContext().bpmModel;
const bpmRunTime = req.getContext().bpmRunTime;
export default {
  getMyOftenFlow(cb) {
    req
      .get(bpmRunTime + `/runtime/instance/v1/getMyOftenFlow`)
      .then(rep => {
        cb(rep.data);
      })
      .catch(error => {
        error.message &&
          Message.error({ message: error.message, type: "error" });
      });
  },
  getHasAuthFlowList(queryFilter, cb) {
    req
      .post(bpmRunTime + `/runtime/instance/v1/getHasAuthFlowList`, queryFilter)
      .then(rep => {
        cb(rep.data);
      })
      .catch(error => {
        error.message &&
          Message.error({ message: error.message, type: "error" });
      });
  },
  saveOftenFlow(data, cb) {
    req
      .post(bpmModel + `/bpmModel/BpmOftenFlow/v1/saveMyOftenFlow`, data)
      .then(rep => {
        cb(rep.data);
      })
      .catch(error => {
        error.message &&
          Message.error({ message: error.message, type: "error" });
      });
  },
  relatedProcess(data, cb) {
    req
      .post(bpmRunTime + `/runtime/instance/v1/relatedProcess`, data)
      .then(response => {
        cb(response);
      });
  },
  getFlowId(data) {
    return req.post(bpmRunTime + "/flow/def/v1/listJsonNoAuth", data);
  },
  getFlowList(data) {
    return req.post(bpmRunTime + "/flow/def/v1/listJson", data);
  },
  // 开启流程（调用此接口之前必须先调用getFormAndBO接口获取开启流程所需参数）
  start(data, cb) {
    req.post(bpmRunTime + "/runtime/instance/v1/start", data).then(response => {
      cb(response.data);
    });
  },
  // 根据流程分类查询流程信息
  getTypeFlow(data) {
    return req.post(bpmRunTime + "/flow/def/v1/listJson2", data);
  },
  // 集团营销补贴待办
  groupTodo(data) {
    return req.get(window.apiageway + "/workflow/task/page/todo", data);
  },
  // 同步bpm信息
  updateBpm(params) {
    return new Promise((resolve, reject) => {
      req
        .get(bpmRunTime + `/assp/subsidiesProject/v1/createBpmOrder`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(rep.data);
          }
        });
    });
  },
  // 获取附件字段
  listFormAttachmentFields(data) {
    return req.get(
      window.apiageway + "/dynamicform/func/listFormAttachmentFields",
      data
    );
  },
  // 附件导出-异步
  attachmentDownload(data) {
    return req.post(
      window.apiageway + "/workflow/processInstance/attachmentDownload",
      data
    );
  },
  // 分页查询下载任务
  getAttachment(data) {
    return req.post(window.apiageway + "/attachment/attachment/dl/list", data);
  },
  // 分页查询下载任务
  dowmloadAttachment(id) {
    return req.get(
      window.apiageway + `/attachment/attachment/${id}/download`,
      {},
      "blob"
    );
  },
  // 恢复下载任务
  recoverDownload(id) {
    return req.put(
      window.apiageway + `/attachment/attachment/${id}/recoverDownload`,
      {}
    );
  },

  // 删除下载任务
  deleteFile(params) {
    return req.post(
      window.apiageway + `/attachment/attachment/download/delete`,
      params
    );
  },

  // 上报流程监控异常
  reportFlowError(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/workflow/exceptionMonitor/create/errorReport",
          params
        )
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(rep.data);
          }
        });
    });
  },

  // 补贴节点用时导出
  exportTime(params) {
    return req.post(
      window.apiageway + "/workflow/report/activity/time/export",
      params,
      "blob"
    );
  },

  // 补贴节点用时导出
  exportNoeInfo(params) {
    return req.post(
      window.apiageway + "/workflow/report/activity/export",
      params,
      "blob"
    );
  },
  //获取实例表单列表
  getInstPage(param) {
    return new Promise((resolve, reject) => {
      req
        .post(bpmRunTime + "/runtime/instance/v1/getInstDetailList", param)
        .then(
          response => {
            resolve(response.data);
          },
          error => {
            reject(error);
          }
        );
    });
    // return roleData.getRolePageJson(param);
  },
  // 流程实例挂起/取消挂起
  forbiddenOrUnForbiddenInst(param) {
    return new Promise((resolve, reject) => {
      let url = bpmRunTime + "/runtime/instance/v1/";
      if (param.isForbidden == "1") {
        url += "unForbiddenInstance?instId=" + param.id;
      } else {
        url += "forbiddenInstance?instId=" + param.id;
      }
      req.get(url).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  // 恢复实例
  restoreInst(param) {
    return new Promise((resolve, reject) => {
      req.get(bpmRunTime + "/runtime/instance/v1/restore?id=" + param.id).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },

  // 获取草稿列表
  getProcessDraft(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/workflow/process/processDraft/pageFindByCriteria",
          params
        )
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(rep.data);
          }
        });
    });
  },

  // 删除草稿列表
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
            reject(rep.data);
          }
        });
    });
  },

  // 根据businessId获取任务列表
  getTaskListByBusinessId(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/assp-portal-eureka/assp/task/notice/getListByBusinessId",
          params
        )
        .then(rep => {
          resolve(rep.data);
        })
        .catch(error => {
          reject(error);
        });
    });
  }
};
