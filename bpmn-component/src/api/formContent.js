import { __request } from '@/plugins/request';

const bpmRumtime = '/assp-portal-eureka';
const form = '/assp-portal-eureka';

export default {
  //根据taskId查找任务表单数据
  taskDetail(data, cb) {
    if (data.taskId) {
      __request()
        .get(
          bpmRumtime +
            `/runtime/task/v1/taskDetailBo?taskId=` +
            data.taskId +
            '&reqParams=&leaderId=' +
            data.leaderId
        )
        .then(response => {
          cb(response.data);
        });
    } else {
      __request()
        .get(bpmRumtime + `/runtime/task/v1/taskDetailBo?taskId=` + data + '&reqParams=')
        .then(response => {
          cb(response.data);
        });
    }
  },
  //根据isntId查找表单数据andBo
  getInstFormAndBO(data, cb) {
    if (data.instId) {
      __request()
        .get(
          bpmRumtime +
            `/runtime/instance/v1/getInstFormAndBO?proInstId=` +
            data.instId +
            '&nodeId=' +
            (data.nodeId || '') +
            '&includData=' +
            (data.includData || true) +
            '&getStartForm=' +
            (data.getStartForm || false)
        )
        .then(response => {
          cb(response.data);
        });
    } else {
      __request
        .get(
          bpmRumtime +
            `/runtime/instance/v1/getInstFormAndBO?proInstId=` +
            data +
            '&nodeId=&includData=true'
        )
        .then(response => {
          cb(response.data);
        });
    }
  },
  //流程启动时获取bo和表单
  getFormAndBO(data, cb) {
    __request()
      .post(bpmRumtime + '/runtime/instance/v1/getFormAndBO', data)
      .then(response => {
        cb(response.data);
      });
  },
  //后台管理预览VUE表单
  previewDesignVue(id, cb) {
    __request()
      .get(form + '/form/form/v1/previewDesignVue?formId=' + id)
      .then(response => {
        cb(response.data);
      });
  },
  //获取表单明显
  preview(id, cb) {
    __request()
      .get(form + '/form/form/v1/getFormById?id=' + id)
      .then(response => {
        cb(response.data);
      });
  }
};
