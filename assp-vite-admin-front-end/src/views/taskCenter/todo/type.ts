
export interface Task {
  createBy: string | null
  updateBy: string | null
  createTime: string
  updateTime: string | null
  createOrgId: string | null
  typeId: string
  typeName: string
  id: string
  name: string
  subject: string
  taskId: string
  execId: string | null
  nodeId: string | null
  procInstId: string
  procDefId: string | null
  instIsForbidden: boolean | null
  procDefKey: string
  procDefName: string
  ownerId: string
  assigneeId: string
  status: string
  priority: string | null
  dueTime: string | null
  suspendState: string | null
  parentId: string
  bpmnInstId: string
  bpmnDefId: string
  transDate: string | null
  authorizeRight: string | null
  identityList: string | null
  skipResult: {
    hasGetSkip: boolean
    skipTask: boolean
    skipType: string
  }
  assigneeName: string
  ownerName: string
  createDate: string
  creatorId: string
  creator: string
  instStatus: string | null
  leaderIds: string
  qualfiedNames: string
  supportMobile: number
  dueDateType: string | null
  dueExpDate: string | null
  dueTaskTime: number
  dueUseTaskTime: number
  dueStatus: number
  urgentStateValue: string | null
  prop1: string | null
  prop2: string | null
  prop3: string | null
  prop4: string | null
  prop5: string | null
  prop6: string | null
  isBpmTask: boolean | null
  dataType: string
  boId: string | null
  urlPc: string | null
  urlApp: string | null
  businessKey: string
  businessPage: string | null
  taskType: string
  bpmnTask: boolean
  gateWay: boolean
  identityEmpty: boolean
}

export interface QueryCondition {
  property: string
  value: string | number
  group: string
  operation: string
  relation: string
}
