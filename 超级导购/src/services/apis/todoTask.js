/*
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2023-12-08 13:28:30
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-06-30 09:16:01
 * @FilePath: \sale-tool-frontend\src\services\apis\todoTask.js
 */
import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 获取任务列表列表
export const getTaskList = ajax().get('/crm/instanceTask/tasks')
// 获取任务回退列表
export const getTaskList_return = ajax().post('/crm/instanceTask/tasks')
// 判断商场是否为生活家商场
export const lifeHomeMarket = ajax().get('/production-order/engineering/lifeHomeMarket')
// 获取任务详情
export const instanceTaskDetail = ajax().get('/crm/instanceTask/{taskId}/detail')
// 获取任务历史记录
export const findTaskHisTask = ajax().get('/crm/instanceTask/{instanceTaskId}/findTaskHisTask')
// 获取我的任务节点
export const findMyTaskStatList = ajax().get('/crm/instanceTask/findMyTaskStatList')
// 合同交期确认-校验接口
export const contractConfirmVerify = ajax().get('/crm/orderContractSign/contractConfirmVerify')
// 保存任务
export const instanceTaskSave = ajax().post('/crm/instanceTask/saveTask')
// 完成任务
export const instanceTaskDeal = ajax().post('/crm/instanceTask/dealTask')
// 延期办理
export const instanceTaskDelay = ajax().put('/crm/instanceTask/delayTask')
// 生成主合同号
export const getMainContractNo = ajax().post('/crm/orderContractSign/mainContractNo')
// 更新主合同相关字段-按客下单
export const updateMainContractInfo = ajax().post('/crm/orderContractSign/updateMainContractInfo')
// 查询服务单合同数
export const orderContractCount = ajax().get('/crm/orderContract/count')
// 合同确认信息保存
export const preSaveContractConfirm = ajax().post('/crm/orderContractSign/preSaveContractConfirm')
// 合同变更
export const contractChange = ajax().post('/crm/orderContract/change')
// 根据流程参数或者表单参数进行实例查询
export const pageFindActive = ajax().post('/workflow/processInstance/v2/pageFindActive')
// 保存服务号关联关系
export const addServiceRelation = ajax().post('/crm/service/addServiceRelation')
// 判断装修项目必填项是否完整
export const projIsComplete = ajax().get('/asp-project/open-api/v1/proj/{projId}/is-complete')
// 查找下一个任务
export const workflowTaskNextTask = ajax().get('/crm/workflow/{taskId}/nextTask')
// 查找下一个任务(批量)
export const workflowBatchTaskNextTask = ajax().get('/crm/workflow/nextBatchTask')
// 批量提交任务
export const instanceTaskMultiDeal = ajax().post('/crm/instanceTask/multiDealTask')
// 合同确认验证码确认
export const checkContractVerificationCode = ajax().post('/crm/orderContractSign/checkContractVerificationCode')
// 回退节点接口-计算责任人
export const prevTasks = ajax().get('/crm/instanceTask/{taskId}/prevTasks')
// 执行回退任务
export const dealReturnTaskUrl = ajax().post('/crm/instanceTask/returnTask')
// 根据条件分页查询商品列表ES
export const queryCommodityByPageFromES = ajax().post('/bsplatform/commodity/queryCommodityByPageFromES')
// 查询目录联动的接口
export const getClassifyList = ajax().post('/bsplatform/external/commodity/getClassifyList')
// 查看客户
export const selectCustomerInfo = ajax().get('/crm/customer/selectCustomerInfo')

// 量尺打卡-查询分页
export const selectMeasurePage = ajax().get('/crm/measure/selectMeasurePage')
// 量尺打卡-解绑
export const deleteMeasureRelation = ajax().post('/crm/measure/deleteMeasureRelation')
// 量尺打卡-绑定
export const saveMeasureRelation = ajax().post('/crm/measure/saveMeasureRelation')
// 量尺打卡-删除
export const deleteMeasure = ajax().post('/crm/measure/deleteMeasure')
// 量尺打卡-查询详情
export const selectMeasureInfo = ajax().get('/crm/measure/selectMeasureInfo')
// 量尺打卡-保存
export const saveMeasureInfo = ajax().post('/crm/measure/saveMeasure')
// 查看量尺信息
export const getOrderMeasureInfo = ajax().get('/crm/orderMeasure/getOrderMeasureInfo')
// 知户型-获取量尺信息
export const getMeasureSchemeList = ajax().post('/crm/measureScheme/list')
// 知户型-根据id获取量尺信息
export const getMeasureSchemeById = ajax().get('/crm/measureScheme/{id}')
// 查询房屋需求信息
export const selectServiceHouse = ajax().get('/crm/serviceHouse/selectServiceHouse')
// 保存房屋需求信息
export const saveServiceHouse = ajax().post('/crm/serviceHouse/saveServiceHouse')
// 根据类型查看方案设计
export const orderDesignDetail = ajax().get('/crm/orderDesign/byType')
// 根据类型查看方案确认
export const orderConfirmDetail = ajax().get('/crm/orderConfirm/byType')
// 查询流程节点任务列表
export const selectWorkflowTaskListById = ajax().get('/crm/workflow/selectWorkflowTaskList/{id}')
// 查询直营团购报备明细表列表
export const pageFindByCriteria = ajax().post('/apply/directGroupDetailReport/pageFindByCriteria')
// 服务单&查询关联状态
export const getRelationStatus = ajax().get('/crm/order/getRelationStatus')
