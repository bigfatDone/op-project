import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 需求变更
export const getPlanAlteration = ajax().post('/crm/demand/selectPage')
export const savePlanAlteration = ajax().post('/crm/demand/saveDemandChange')
export const getBrandCategoryByServiceId = ajax().get('/crm/demand/getBrandCategoryByServiceId')
export const selectOrgById = ajax().get('/ucenterapi/internal/org/selectOrgById')

// 根据服务号判断可选择的执行流程
export const startWorkflowList = ajax().get('/crm/service/startWorkflowList')
// 查询服务号下服务单任务节点明细
export const selectOrderNodeTask = ajax().get('/crm/order/selectOrderNodeTask')
// 查询服务单对应任务的实例详情
export const orderTaskDetail = ajax().get('/crm/instanceTask/orderTaskDetail')
// 查询服务单的方案设计详情
export const getDesignScheme = ajax().get('/crm/orderDesignScheme/detail')
// 查询服务单的方案设计详情（多个）
export const getDesignSchemes = ajax().post('/crm/orderDesignScheme/details')
// 邀约信息变更
export const updateVisitInfo = ajax().post('/crm/orderConfirm/updateVisitInfo')
// 查询服务单的方案设计详情
export const getSimpleDetails = ajax().get('/crm/orderDesignScheme/simpleDetails')

// 查询工厂订单
export const factoryOrderList = ajax().post('/mtdsretailouter/productionOrderQuery/selectProductionOrderByServiceOrderIds')
export const factoryOrderDetail = ajax().post('/mtdsretailouter/progress/query')
// caxa案例列表
export const getTaskInfoListByMtdsIdPage = ajax().get('/superguide/caxa/getTaskInfoListByMtdsIdPage')

// 编辑需求基本信息
export const updateDemandChange = ajax().put('/crm/demand/updateDemandChange')

// 	压缩空间图片-任务
export const compressSpacePic = ajax().get('/crm/anonymous/task/compressSpacePic')
