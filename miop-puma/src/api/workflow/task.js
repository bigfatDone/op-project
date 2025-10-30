import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services'
const ajax = (config) => new Ajax(config)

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
const TIME_EXPORT = ajax().setResponseType('blob').post('/workflow/report/activity/time/export')
export default {
  // 发起主版本流程
  startProcess(params) {
    return request(PROCESS_START, params)
  },
  // 任务详情
  taskDetail(params) {
    return new Promise((resolve) => {
      request(TASK_DETAIL, params).then((res) => {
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
    return new Promise((resolve) => {
      request(REJECT_ABLE_NODES, params).then((res) => {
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
  // 更改执行人
  changeAssignee(params) {
    return request(CHANGE_ASSIGNEE, params)
  },
  // 工作流节点用时导出
  tiemExport(params) {
    return request(TIME_EXPORT, params)
  },
}
