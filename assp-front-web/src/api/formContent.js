import req from "@/request.js";
import store from "@/store";

const bpmRumtime = req.getContext().bpmRunTime;
const form = req.getContext().form;
export default {
  //根据taskId查找任务表单数据
  taskDetail(data, cb) {
    if (data.taskId) {
      req
        .get(
          bpmRumtime +
            `/runtime/task/v1/taskDetailBo?taskId=` +
            data.taskId +
            "&reqParams=&leaderId=" +
            data.leaderId
        )
        .then(response => {
          cb(response.data);
        });
    } else {
      req
        .get(
          bpmRumtime +
            `/runtime/task/v1/taskDetailBo?taskId=` +
            data +
            "&reqParams="
        )
        .then(response => {
          cb(response.data);
        });
    }
  },
  setPersonalSendObjFn(data) {
    const processTableKey = ["ztcgsqd", "zttgsqd"];
    const personalSendObjKeyArr = [
      { key: "createTime", value: "entrance_guard_send_create_dt" },
      { key: "statusVal", value: "entrance_guard_send_status" },
      { key: "completeTime", value: "entrance_guard_send_update_dt" }
    ];
    // 0未发送，1已发送，2已接收，3发送失败
    const statusMap = {
      0: "未发送",
      1: "已发送",
      2: "已接收",
      3: "发送失败"
    };
    let personalSendObj = {
      qualfiedNames: "系统",
      auditorName: "系统",
      opinion: "传送参观人员参数",
      statusVal: "",
      createTime: "",
      completeTime: "",
      taskName: "传送参观人员名单"
    };
    for (let key in data.data) {
      if (processTableKey.includes(key)) {
        personalSendObjKeyArr.forEach(item => {
          personalSendObj[item.key] = data.data[key][item.value];
        });
      }
    }
    personalSendObj.statusVal = statusMap[personalSendObj.statusVal];
    if (personalSendObj.statusVal) {
      store.dispatch("storeProcess/setShowroomOpinions", personalSendObj);
    }
  },
  //根据isntId查找表单数据andBo
  getInstFormAndBO(data, cb) {
    if (data.instId) {
      let insPermission = data.insPermission ? "&insPermission=true" : "";
      req
        .get(
          bpmRumtime +
            `/runtime/instance/v1/getInstFormAndBO?proInstId=` +
            data.instId +
            "&nodeId=" +
            (data.nodeId || "") +
            "&includData=" +
            (data.includData || true) +
            "&getStartForm=" +
            (data.getStartForm || false) +
            insPermission
        )
        .then(response => {
          this.setPersonalSendObjFn(response.data);
          cb(response.data);
        });
    } else {
      req
        .get(
          bpmRumtime +
            `/runtime/instance/v1/getInstFormAndBO?proInstId=` +
            data +
            "&nodeId=&includData=true"
        )
        .then(response => {
          cb(response.data);
        });
    }
  },
  setNodeStatus(data) {
    if (data.form) {
      store.dispatch("storeProcess/setNodeStatus", data.form.status);
    } else {
      store.dispatch("storeProcess/setNodeStatus", null);
    }
  },
  //流程启动时获取bo和表单
  getFormAndBO(data, cb) {
    req
      .post(bpmRumtime + "/runtime/instance/v1/getFormAndBO", data)
      .then(response => {
        this.setNodeStatus(response.data);
        cb(response.data);
      });
  },
  //后台管理预览VUE表单
  previewDesignVue(id, cb) {
    req
      .get(form + "/form/form/v1/previewDesignVue?formId=" + id)
      .then(response => {
        cb(response.data);
      });
  },
  //获取表单明显
  preview(id, cb) {
    req.get(form + "/form/form/v1/getFormById?id=" + id).then(response => {
      cb(response.data);
    });
  },
  //获取表单主版本
  getFormListVersions(data, cb) {
    req.post(form + "/form/form/v1/listVersions", data).then(response => {
      cb(response.data);
    });
  }
};
