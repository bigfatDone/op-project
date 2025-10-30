import Ajax from '@/request/convertors/ajax-config'
import { request } from '@/request/index'
const ajax = config => new Ajax(config)
const PROCESS_FORM_HTML = ajax().get('/workflow/process/formHtml')
const GET_TODO_LIST = ajax().post('/workflow/task/page/todo')
const GET_FLOW_VERID = ajax().get('/workflow/model/getMasterVersionProcessDefId/:modelKey')
const GET_DETAIL_BY_INSTID = ajax().get('/workflow/processInstance/detail')
const GET_DETAIL_BY_TASKID = ajax().get('/workflow/task')
const FIRST_ACTIVITY_BUTTON_LIST = ajax().get('/workflow/model/master/firstActivityButtonList/:modelKey')
const FORM_AND_PROCESS_INSTANCE_EXTEND_INFP = ajax().get('/workflow/task/formAndProcessInstanceExtendInfo')
const LIST_FORM_ATTACHMENT_FIELDS = ajax().get('/dynamicform/func/listFormAttachmentFields')
const ATTACHMENT_DOWNLOAD = ajax().post('/workflow/processInstance/attachmentDownload')
const HANDLE_TO_READ_MARK = ajax().get('/workflow/task/toReadTask/markHandle') // 标记为已读
const BATCH_TASK_LIST_APPLY = ajax().post('/workflow/task/batch/apply')
export default {
  // 获取流程表单发起渲染页
  getFormHtml(params) {
    return new Promise(resolve => {
      request(PROCESS_FORM_HTML, params).then(res => {
        resolve(res.data)
      })
    })
  },
  getDetailByInstId(params) {
    return new Promise(resolve => {
      request(GET_DETAIL_BY_INSTID, params).then(res => {
        resolve(res.data)
      })
    })
  },
  getDetailByTaskId(params) {
    return new Promise(resolve => {
      request(GET_DETAIL_BY_TASKID, params).then(res => {
        resolve(res.data)
      })
    })
  },
  getFlowId(modelKey) {
    return new Promise((resolve, reject) => {
      request(GET_FLOW_VERID, {
        modelKey,
      }).then(res => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getTodoList(params) {
    return new Promise(resolve => {
      request(GET_TODO_LIST, params).then(res => {
        resolve(res.data)
      })
    })
  },
  getFirstActivityButtonListByModelKey(params) {
    return new Promise(resolve => {
      request(FIRST_ACTIVITY_BUTTON_LIST, params).then(res => {
        resolve(res.data)
      })
    })
  },
  getFormAndProcessInstanceExtendInfo(params) {
    return new Promise(resolve => {
      request(FORM_AND_PROCESS_INSTANCE_EXTEND_INFP, params).then(res => {
        resolve(res.data)
      })
    })
  },
  listFormAttachmentFields(params) {
    return new Promise(resolve => {
      request(LIST_FORM_ATTACHMENT_FIELDS, params).then(res => {
        resolve(res.data)
      })
    })
  },
  attachmentDownload(params) {
    return new Promise(resolve => {
      request(ATTACHMENT_DOWNLOAD, params).then(res => {
        resolve(res)
      })
    })
  },
  handleToReadMark(params) {
    return new Promise(resolve => {
      request(HANDLE_TO_READ_MARK, params).then(res => {
        resolve(res)
      })
    })
  },
  // 批量审批
  // taskList: [{
  //   taskId: '123',
  //   processInstanceId: '123',
  // }]
  batchApprovalTaskList(params) {
    return new Promise(resolve => {
      request(BATCH_TASK_LIST_APPLY, params).then(res => {
        resolve(res)
      })
    })
  },
}
