import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 装修项目列表
export const getProjectList = ajax().get('/crm/decoration/project/page')

// 查询合同审核信息列表
export const selectContractAuditInfoList = ajax().get('/crm/decoration/contract/selectContractAuditInfoList')
// 更新审核状态
export const updateContractAuditInfoStatus = ajax().post('/crm/decoration/contract/updateContractAuditInfoStatus')

// 装修项目信息
export const getProjectInfo = ajax().get('/crm/decoration/project/info/{projectId}')

// 装修进度
export const decorationTask = ajax().get('/crm/decoration/project/task')
// 装修任务记录
export const decorationTaskBroadcast = ajax().get('/crm/decoration/project/{cloudCubicTaskId}/broadcast')

// 项目请款信息
export const getBillByProjectId = ajax().get('/crm/decoration/project/bill/detailList/{projectId}')

// 查询电子合同签约记录列表
export const selectEContractList = ajax().get('/crm/econtract/selectEcontractList')

// 查询客户电子合同-取消电子合同
export const cancelEContract = ajax().post('/crm/econtract/cancelEcontract')

// 查询客户电子合同-发起作废协议签约
export const startEContractInvalidFlow = ajax().post('/crm/econtract/startEcontractInvalidFlow')

// 查询电子合同-草稿
export const decorSelectTempEcontract = ajax().get('/crm/decoration/contract/selectTempEcontract')

// 查询电子合同发起详情
export const selectContractInfo = ajax().get('/crm/decoration/contract/selectContractInfo')

// 删除草稿
export const deleteCustomerEcontract = ajax().post('/crm/econtract/deleteCustomerEcontract')

// 保存装企电子合同
export const decorSaveEcontract = ajax().post('/crm/decoration/contract/saveEcontract')

// 发起电子签约
export const decorStartEcontractFlow = ajax().post('/crm/decoration/contract/startEcontractFlow')
// 工地扫码报名详情
export const registrationGetById = ajax().get('/personalcenter/anonymous/registration/getById')
// 检查核销
export const registrationCheckVerification = ajax().get('/personalcenter/anonymous/registration/checkVerification')
