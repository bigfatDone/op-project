export const NO_CONFIGURED_USER_EXCEPTION = {
  code: '117034',
  message: '节点未配置审核人,请检查流程配置!',
}
export const NO_AVAILABLE_USER_THROW_MODE_EXCEPTION = {
  code: '117037',
  message: '节点无可用审核人,请联系管理员！',
}
export const NO_AVAILABLE_USER_SELECT_MODE_EXCEPTION = {
  code: '117023',
  message: '下个节点【Activity_1kbmr0u】用户不存在或已离职！请手动选择流转审核人！',
}

export const UNKNOWN_ERROR = {
  code: '',
  message: '未知错误，请联系管理员',
}

export const APPLY = '/task/apply'
export const REJECT = '/task/reject'
export const DELEGATE = '/task/delegate'
export const STOP = '/task/stop'
export const AGENT = '/task/agent'
export const TO_READ = '/task/toRead'
export const COMMUNICATION_TASK = '/task/communicationTask' // 创建沟通
export const COMMUNICATION_TASK_REPLY = '/task/communicationTask/reply' // 沟通回复
export const COMMUNICATION_TASK_CANCEL = '/task/communicationTask/cancel' // 沟通任务取消
export const TEMPSAVE = '/task/tempSave' // 保存
export const COUNTERSIGN = '/task/page/manage' // 会签
export const MULTI_INSTANCE_ADD = '/multiInstance/multiAdd' // 加签
export const MULTI_INSTANCE_PASSED = '/multiInstance/multiPassed' // 赞成会签
export const MULTI_INSTANCE_REJECT = '/multiInstance/multiReject' // 反对会签
export const DELETE = '/processInstance/delete' // 删除

export const BUTTON_TYPE = {
  [APPLY]: 'APPLY',
  [REJECT]: 'REJECT',
  [STOP]: 'STOP',
  [AGENT]: 'AGENT',
  [TO_READ]: 'TO_READ',
  [DELEGATE]: 'DELEGATE',
  [COMMUNICATION_TASK]: 'COMMUNICATION_TASK',
  [COMMUNICATION_TASK_REPLY]: 'COMMUNICATION_TASK_REPLY',
  [COMMUNICATION_TASK_CANCEL]: 'COMMUNICATION_TASK_CANCEL',
  [TEMPSAVE]: 'TEMPSAVE',
  [COUNTERSIGN]: 'COUNTERSIGN',
  [MULTI_INSTANCE_ADD]: 'MULTI_INSTANCE_ADD',
  [MULTI_INSTANCE_PASSED]: 'MULTI_INSTANCE_PASSED',
  [MULTI_INSTANCE_REJECT]: 'MULTI_INSTANCE_REJECT',
  [DELETE]: 'DELETE',
}

export const SCRIPT = 'SCRIPT'

// emit 事件
export const HANDLE_DRAFT = 'handle-draft'
export const HANDLE_SUCCESS = 'handle-success'
export const HANDLE_ERROR = 'handle-error'
export const HANDLE_BACK = 'handle-back'
export const HANDLE_ROUTER = 'handle-router'
export const ERROR = 'error'
export const SUCCESS = 'success'

// 客户端
export const H5 = 'H5'
export const PC = 'PC'
