export interface pageIndex {
  pageNo?: number
  pageSize?: number
}

export interface CarouselItem {
  content: string
  createTime: string
  id: string
  size: number
  sysPlatform: string | null | string
  sysPlatformName: string | null | string
  title: string
  type: string
  typeId: string
  typeName: string
  sourceJson: string
}

export interface LatestTodo {
  id: string
  type: string
  size: number
  title: string
  content: string
  sysPlatform: string
  sysPlatformName: string
  typeId: string
  typeName: string
  createTime: string
}

export interface pageIndex1<T = any> {
  pageNo: number
  pageSize: number
  querys?: T
}

export interface MessageParam extends pageIndex1 {
  msgStatus: string
  sysPlatformList: string[]
}
export interface MessageItem {
  businessId: string
  businessLabel: string
  businessLabelName: string
  content: string
  createDt: number
  expireDt: number
  id: string
  lastUpdateDt: number
  msgStatus: string
  msgStatusName: string
  msgType: string
  msgTypeName: string
  msgUrgencyLevel: string
  msgUrgencyLevelName: string
  priority: number
  receiver: string
  receiverId: string
  sender: string
  senderId: string
  sysModule: string
  sysNode: string
  sysNodeCategory: string
  sysNodeCategoryName: string
  sysPlatform: string
  title: string
  traceId: string
  userBizType: string
}
export interface TodoTaskItem {
  createBy: null | string
  updateBy: null | string
  createTime: string
  updateTime: null | string
  createOrgId: null | string
  typeId: string
  typeName: string
  id: null | string
  name: string
  subject: string
  taskId: string
  execId: null | string
  nodeId: null | string
  procInstId: string
  procDefId: null | string
  instIsForbidden: null | string
  procDefKey: string
  procDefName: string
  ownerId: string
  assigneeId: string
  status: string
  priority: null | string
  dueTime: null | string
  suspendState: null | string
  parentId: string
  bpmnInstId: string
  bpmnDefId: string
  transDate: null | string
  authorizeRight: null | string
  identityList?: {
    id: string
    name: string
  }[]
  skipResult: {
    hasGetSkip: boolean
    skipTask: boolean
    skipType: string
  }
  assigneeName: string
  ownerName: string
  createDate: string
  creatorId: null | string
  creator: string
  instStatus: null | string
  leaderIds: string
  qualfiedNames: string
  supportMobile: 0
  dueDateType: null | string
  dueExpDate: null | string
  dueTaskTime: 0
  dueUseTaskTime: 0
  dueStatus: 0
  urgentStateValue: null | string
  prop1: null | string
  prop2: null | string
  prop3: null | string
  prop4: null | string
  prop5: null | string
  prop6: null | string
  isBpmTask: null | string
  dataType: string
  boId: string
  urlPc: string
  urlApp: string
  identityEmpty: boolean
  gateWay: boolean
  bpmnTask: boolean
}
export interface TodoTask<T = any> {
  records: T[]
  total: number
  pages: number
  current: number
  size: number
}

export interface AppActivityItem {
  activityId: string
  activityName: string
  activityType: string
  startDt: string
  endDt: string
  orgBelongMarketClassify: null | string
  orgBelongMarketClassifyName: null | string
  sourceJson: string
}

export interface SubsidiesActivityParams {
  searchKey?: string
  year?: string
  classifyList?: string[]
  pageBean: {
    page: number
    pageSize: number
  }
}

export interface pageIndex2<T = any> {
  current: number
  pages: number
  size: number
  total: number
  records?: T[]
}
export interface SubsidiesActivityItem {
  activityName: string
  activityType: number
  adType: string
  attachments: string
  bpmConfId: string
  content: string
  createBy: null | string
  createDt: string
  createOrgId: null | string
  createTime: null | string
  creator: string
  creatorId: string
  deleted: number
  endDt: string
  finalFlowDef: string
  flowClassifyCode: string
  id: string
  isFill: number
  lastUpdateDt: string
  lastUpdator: string
  lastUpdatorId: string
  mainProject: {
    approveList: null | string
    attachments: null | string
    bpmConfList: {
      benefitDeptCode: string
      benefitDeptName: string
      benefitOrgCode: string
      benefitOrgId: string
      benefitOrgName: string
      confClassifyCode: string
      financialAuditAccount: string
      financialAuditName: string
      id: string
      materialCode: string
      materialName: string
      projectId: string
      specialMaterialCode: null | string
      specialMaterialName: null | string
      subsidyClassify: string
      subsidyClassifyCode: string
      subsidyProject: string
      subsidyProjectCode: string
      subsidyProjectVoList: null | string
      type: string
      typeName: string
      undertake: string
    }[]
    businessApprover: null | string
    businessApproverId: null | string
    classifyCode: string
    classifyName: string
    content: null | string
    createDt: string
    creator: string
    creatorId: string
    defKey: string
    defVersion: null | string
    deleted: number
    documentType: null | string
    endDt: string
    fillSendType: null | string
    fillType: number
    formBizTableName: string
    formData: null | string
    formKey: string
    formVersion: number
    groupApprover: null | string
    groupApproverId: null | string
    id: string
    isMain: string
    lastUpdateDt: string
    lastUpdator: string
    lastUpdatorId: string
    needForRecord: string
    projectKey: string
    projectName: string
    projectVersion: number
    publishId: null | string
    publishName: null | string
    startDt: string
    status: number
    subsidiesBudget: string
    subsidiesBudgetAmount: string
    type: number
    typeName: string
    undertake: null | string
    versionNo: string
    year: string
  }
  projectKey: string
  receiver: string
  startDt: string
  status: number
  updateBy: null | string
  updateTime: null | string
}

export interface ActivityCommonParams {
  pageNum: number
  pageSize: number
  classifyCodes: string[]
  status?: number
  processType?: number
  activityName?: string
  typeList?: number[]
  type?: number
  processKey?: string
  processKeyList?: string[]
}

export interface ActivityCommonPost<T = any> {
  customizePage?: any
  page: number
  pageSize: number
  rows: T[]
  total: number
}

export interface ActivityCommonItem {
  activityName: string
  attachments: string
  boAlias: string
  classifyCode: string
  classifyName: string
  content: string
  createBy: null | string
  createDt: string
  createOrgId: null | string
  createTime: null | string
  creator: string
  creatorId: string
  deleted: number
  departmentId: string
  departmentName: string
  endDt: string
  formKey: string
  id: string
  isFill: number
  lastUpdateDt: string
  lastUpdator: string
  lastUpdatorId: string
  pictures: string
  processId: string
  processKey: string
  processName: string
  processType: string
  receiver: string
  startDt: string
  status: number
  type: number
  typeName: string
  updateBy: null | string
  updateTime: null | string
}

export interface ActivityInstanceParams extends pageIndex1 {
  activityStatus: number
  activitySearchKey?: string
}
export interface ActivityInstanceItem {
  activityContentList: string | null
  activityStatus: number
  activityStatusName: string
  activityType: number
  activityTypeName: string
  applyStatus: number
  applyStatusName: string
  belongMarketClassify: string
  belongMarketClassifyName: string
  commonAttachmentList: string | null
  createDt: number
  creator: string
  description: string
  endDt: number
  flowKey: string | null
  id: string
  lastUpdateDt: number
  lastUpdator: string
  name: string
  orgMarketDetailCO: string | null
  receiveRange: string
  startDt: number
}

export interface SubsidyListParams {
  pageNum: number
  pageSize: number
  id?: string
  activityName?: string
  classifyCode?: string
  classifyName?: string
  processId?: string
  processName?: string
  processKey?: string
  processType?: string
  type?: number
  typeName?: string
  status?: number
  isFill?: number
  deleted?: number
  classifyCodes?: string[]
  validityDt: number
}
export interface SubsidyListItem {
  activityInstRelations: string | null
  activityName: string
  attachments: string
  boAlias: string
  classifyCode: string | null
  classifyName: string | null
  content: string
  createDt: string
  creator: string
  creatorId: string
  data: string | null
  defName: string | null
  deleted: number
  departmentId: string
  departmentName: string | null
  endDt: string
  formKey: string
  id: string
  instId: string | null
  isFill: number
  lastUpdateDt: string
  lastUpdator: string
  lastUpdatorId: string
  orgId: string | null
  pictures: string
  processId: string | null
  processKey: string
  processName: string
  processType: string | null
  receiver: string | null
  startDt: string
  status: number
  type: number
  typeName: string
}

export interface MaterialsParams {
  name?: string
  pageNo?: number
  pageSize?: number
}
export interface MaterialsItem {
  adColumnShow: number
  author: string
  bannerFileList: any[]
  categoryList: {
    categoryId: string
    categoryName: string
  }[]
  commentQty: number
  content: string
  contentModel: string
  coverFileList: {
    businessId: string
    businessType: string
    coverPicture: number
    createDt: number
    deleted: number
    id: string
    name: string
    path: string
    size: number
    sort: number
    suffix: string
    type: string
  }[]
  createDt: number
  creator: string
  creatorId: string
  downloadQty: number
  endPeriod: number
  esFlag: boolean
  extendInfo: string
  formId: string
  hadEvaluate: boolean
  hadRead: boolean
  id: string
  isCollect: string
  lastUpdateDt: number
  lastUpdator: string
  lastUpdatorId: string
  likeQty: number
  pay: number
  payAmount: number
  picture: string
  roofPlacement: number
  searchQty: number
  shareAccount: string
  shareId: string
  shareName: string
  shareQty: number
  startPeriod: number
  status: number
  title: string
  type: string
  updateViewPermission: boolean
  videoType: boolean
  websiteId: string
  wxCollections: number
}
export interface MaterialsItemExtendInfo {
  activityAttachs: any[]
  activityName: string
  allowanceMainCate: string
  allowanceSubCate: string
  allowanceTotal: string
  allowanceYearly: number
  brand: string
  category: string
  classify: string
  definitionId: string
  doRemark: string
  mainRemark: string
  messagePush: string
  otherRemark1: string
  otherRemark2: string
  otherRemark3: string
  resourceRemark: string
  shopRemark: string
}
export interface DjCheckParams {
  app?: number
}
export interface DjCheckRes {
  state: boolean
  code: string
}
export interface CreateDistributor {
  activityId: string
  activityName: string
  orgNo: string
  orgName: string
  orgId: string
  distributorNumber: string
  distributorName: string
}
