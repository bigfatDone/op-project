import Ajax from '@/request/convertors/ajax-config'
import { request } from '@/request'
const ajax = config => new Ajax(config)
const PROCESS_START = ajax().post('/workflow/process/start')
const TASK_DETAIL = ajax().get('/workflow/task')
const AGREE_ACTION = ajax().post('/workflow/task/apply')
const STOP_ACTION = ajax().post('/workflow/task/stop')
const REJECT_ACTION = ajax().post('/workflow/task/reject')
const DELEGATE_ACTION = ajax().post('/workflow/task/delegate')
const REJECT_ABLE_NODES = ajax().get('/workflow/task/rejectable/node/:taskId')
const AGENT_ACTION = ajax().post('/workflow/task/agent')
const TO_READ_TASK = ajax().post('/workflow/task/toReadTask')
const TO_READ_TASK_HANDLE = ajax().post('/workflow/task/toReadTask/handle')
const TASK_PAGE_MANEGE = ajax().post('/workflow/task/page/manage')
const CHANGE_ASSIGNEE = ajax().post('/workflow/task/changeAssignee')
const COMMUNICATION_TASK = ajax().post('/workflow/task/communicationTask')
const COMMUNICATION_TASK_REPLY = ajax().post('/workflow/task/communicationTask/reply')
const COMMUNICATION_TASK_CANCEL = ajax().post('/workflow/task/communicationTask/cancel')
const TEMP_TASK_SAVE = ajax().post('/workflow/task/tempSave')
const MULTI_INSTANCE_ADD = ajax().post('/workflow/multiInstance/add')
const MULTI_INSTANCE_COMPLETE = ajax().post('/workflow/multiInstance/complete')
const TASK_PAGE_TOREAD_MANEGE = ajax().post('/workflow/task/page/toRead/manage')
const TASK_TRANSFER_PAGE = ajax().post('/workflow/task/page/transfer')
const TASK_TRANSFER = ajax().post('/workflow/task/transfer')
const EXPORT_TASK_TRANSFER_PAGE = ajax().post('/workflow/task/export/pageTransfer').setResponseType('blob')
const TASK_TRANSFER_DETAIL = ajax().post('/workflow/task/transfer/detail')
const PROCESS_INSTANCE_TIME_NOTICE = ajax().get('/workflow/processInstance/timeNotice/:processInstanceId')
const TASK_TIME_NOTICE = ajax().get('/workflow/task/timeNotice/:taskId')
const TASK_EXPORT_MANAGER = ajax().post('/workflow/task/export/manage').setResponseType('blob')

export default {
  // 发起主版本流程
  startProcess(params) {
    return request(PROCESS_START, params)
  },
  // 任务详情
  taskDetail(params) {
    return new Promise(resolve => {
      request(TASK_DETAIL, params).then(res => {
        resolve(res.data)
      })
    })
  },
  // 同意
  agreeAction(params) {
    return request(AGREE_ACTION, params)
  },
  // 转办
  agentAction(params) {
    return request(AGENT_ACTION, params)
  },
  // 驳回
  rejectAction(params) {
    return request(REJECT_ACTION, params)
  },
  // 获取可驳回节点
  rejectableNodes(params) {
    return new Promise(resolve => {
      request(REJECT_ABLE_NODES, params).then(res => {
        resolve(res.data)
      })
    })
  },
  // 转办
  async delegateAction(params) {
    const { status } = await request(DELEGATE_ACTION, params)
    return status
  },
  // 终止
  stopAction(params) {
    return request(STOP_ACTION, params)
  },
  // 传阅任务创建
  toReadTask(params) {
    return request(TO_READ_TASK, params)
  },
  // 将待阅任务标记为已完成/回复
  toReadTaskHandle(params) {
    return request(TO_READ_TASK_HANDLE, params)
  },
  // 获取任务管理列表（ASSP用 包含流程数据权限逻辑）
  taskPageManage(params) {
    return request(TASK_PAGE_MANEGE, params)
  },
  // 获取待阅任务管理列表（ASSP用 包含流程数据权限逻辑）
  taskPageToReadManage(params) {
    return request(TASK_PAGE_TOREAD_MANEGE, params)
  },
  // 更改执行人
  changeAssignee(params) {
    return request(CHANGE_ASSIGNEE, params)
  },
  // 沟通任务创建
  createCommunicationTask(params) {
    return request(COMMUNICATION_TASK, params)
  },
  // 沟通回复
  replyCommunicationTask(params) {
    return request(COMMUNICATION_TASK_REPLY, params)
  },
  // 沟通任务取消
  cancelCommunicationTask(params) {
    return request(COMMUNICATION_TASK_CANCEL, params)
  },
  // 任务表单暂存
  tempTaskSave(params) {
    return request(TEMP_TASK_SAVE, params)
  },
  // 加签
  multiInstanceAdd(params) {
    return request(MULTI_INSTANCE_ADD, params)
  },
  // 会签同意/反对
  multiInstanceComplete(params) {
    return request(MULTI_INSTANCE_COMPLETE, params)
  },
  // 分页查询任务移交记录
  taskTransferPage(params) {
    return request(TASK_TRANSFER_PAGE, params)
  },
  // 任务移交
  taskTransfer(params) {
    return request(TASK_TRANSFER, params)
  },
  // 导出任务移交记录
  exportTaskTransferPage(params) {
    return request(EXPORT_TASK_TRANSFER_PAGE, params)
  },
  // 查询任务移交明细
  taskTransferDetail(params) {
    return request(TASK_TRANSFER_DETAIL, params)
  },
  // 获取流程用时提醒
  processInstanceTimeNotice(params) {
    return request(PROCESS_INSTANCE_TIME_NOTICE, params)
  },
  // 获取任务用时提醒
  taskTimeNotice(params) {
    return request(TASK_TIME_NOTICE, params)
  },
  exportTaskCommitInfo(params) {
    return request(TASK_EXPORT_MANAGER, params)
  },
}
