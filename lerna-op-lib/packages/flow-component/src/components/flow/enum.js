export const COMMENT_TYPE = [
  { label: '流程开始', value: 'START' },
  { label: '申请人提交', value: 'SUBMIT' },
  { label: '审核中', value: 'APPLYING' },
  { label: '审批通过', value: 'APPLY' },
  { label: '组任务签收', value: 'SIGNED' },
  { label: '组任务退回', value: 'UNSIGNED' },
  { label: '节点驳回', value: 'REJECT' },
  { label: '节点终止', value: 'STOP' },
  { label: '委派', value: 'DELEGATE' },
  { label: '转办', value: 'AGENT' },
  { label: '结束', value: 'END' },
  { label: '传阅', value: 'TOREAD' },
  { label: '传阅回复', value: 'TOREAD_REPLY' },
  { label: '发起沟通', value: 'COMMUNICATION_START' },
  { label: '沟通', value: 'COMMUNICATION' },
  { label: '沟通被取消', value: 'COMMUNICATION_CANCEL' },
  { label: '沟通回复', value: 'COMMUNICATION_REPLY' },
  { label: '沟通取消', value: 'COMMUNICATION_REJECT' },
  { label: '发起加签', value: 'ADD_MULTI_INSTANCE' },
  { label: '赞成会签', value: 'MULTI_INSTANCE_PASSED' },
  { label: '反对会签', value: 'MULTI_INSTANCE_REJECT' },
  { label: '删除', value: 'DELETE' },
]

export const DEFAULT = 'DEFAULT'
export const START = 'START'
export const PROCESS_DRAFT_SAVE = 'PROCESS_DRAFT_SAVE'
export const PROCESS_DRAFT_MODIFY = 'PROCESS_DRAFT_MODIFY'
export const MODIFY_SYNC = 'MODIFY_SYNC'
