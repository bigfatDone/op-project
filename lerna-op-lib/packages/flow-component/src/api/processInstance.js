import Ajax from '@/request/convertors/ajax-config'
import { request } from '@/request'
import { getRequestConfig } from '@/helper/tool'
const ajax = config => new Ajax(config)
const DEFAULT_FORM_HANDLER_CREATE = gatewayPath =>
  getRequestConfig.call(ajax, '/workflow/defaultFormHandler/create', gatewayPath) // 创建表单
const DEFAULT_FORM_HANDLER_MODIFY = gatewayPath =>
  getRequestConfig.call(ajax, '/workflow/defaultFormHandler/modify', gatewayPath) // 更新表单
const TRACE = ajax().get('/workflow/processInstance/trace/:processInstanceId')
const LIST_COMMENT = ajax().get('/workflow/processInstance/listComment/:processInstanceId')
const LAST_COMMENT = ajax().get('/workflow/processInstance/lastComment/:processInstanceId')
const PAGE_FIND_ACTIVE_CRITERIA = ajax().post('/workflow/process/processDefinition/pageFindByCriteria')
/**
 * @deprecated 这个接口将来废弃，统一启用DEFAULT_FORM_HANDLER_CREATE
 */
const SAVE_PROCESS_DRAFT = ajax().post('/workflow/process/saveProcessDraft')
/**
 * @deprecated 这个接口将来废弃，统一启用DEFAULT_FORM_HANDLER_MODIFY
 */
const UPDATE_PROCESS_DRAFT = ajax().post('/workflow/process/updateProcessDraft')

const DELETE_PROCESS_DRAFT = ajax().delete('/workflow/process/deleteProcessDraft/:id')
const DELETE_PROCESS_DRAFT_WHEN_START_PROCESS = ajax().delete(
  '/workflow/process/deleteProcessDraftWhenStartProcess/:id'
)
const GET_PROCESS_DRAFT_DETAIL = ajax().get('/workflow/process/getProcessDraftDetail')
const PAGE_FIND_BY_CRITERIA = ajax().post('/workflow/process/processDraft/pageFindByCriteria')
const GET_EXTEND_GRAPH_INFO = ajax().get('/workflow/processInstance/getExtendGraphInfo/:processInstanceId')
const PAGE_FIND_MANAGEMENT_INSTANCE_BY_CRITERIA = ajax().post(
  '/workflow/processInstance/pageFindManagementInstanceByCriteria'
)
const PROCESS_INSTANCE_DETAIL = ajax().post('/workflow/processInstance/detail')

const PROCESS_INSTANCE_DELETE = ajax().delete('/workflow/processInstance/delete/:processInstanceId')
const PROCESS_INSTANCE_SUSPEND = ajax().post('/workflow/processInstance/suspend/:processInstanceId')
const PROCESS_INSTANCE_ACTIVATE = ajax().post('/workflow/processInstance/activate/:processInstanceId')
const PROCESS_INSTANCE_STOP = ajax().post('/workflow/processInstance/stop/:processInstanceId')
const START_PROCESS_BY_DEFINITION = ajax().post('/workflow/process/definition/start') // 按流程定义发起流程'

const FIRST_ACTIVITY_BUTTON_LIST = ajax().get(
  '/workflow/process/definition/firstActivityButtonList/:processDefinitionId'
) // 获取流程中第一个节点的按钮列表

const FLOW_INST_LIST_BY_ES = ajax().post('/workflow/processInstance/v2/pageFindActive') // 根据表单数据分页查询流程实例数据
const FLOW_INST_LIST_BY_ES_AND_AUTH = ajax().post('/workflow/processInstance/v2/pageFindActiveAndAuth') // 根据表单数据分页查询流程实例数据带权限

const PROCESS_INSTANCE_SOFT_DELETE = ajax().delete('/workflow/processInstance/softDelete/:processInstanceId')

const PROCESS_INSTANCE_EXPORT = ajax().post('/workflow/processInstance/v2/export').setResponseType('blob') // 批量导出查询流程实例数据

const SHOP_FLOW_SELECT = ajax().post('/assp-portal-eureka/assp/shopFlowSelect/v1/listJson') //获取营销补贴关系（分页）

const FLOW_INST_DELETE_BY_ID = ajax().delete('/workflow//processInstance/delete/:processInstanceId') // 流程实例删除

const GET_ACTIVITY_DETAIL = ajax().get('/assp-portal-eureka/assp/subsidiesActivity/v1/getJson') // 获取活动信息
export default {
  // 表单创建
  defaultFormHandlerCreate(params, gatewayPath = '') {
    return request(DEFAULT_FORM_HANDLER_CREATE(gatewayPath), params)
  },
  // 表单更新
  defaultFormHandlerModify(params, gatewayPath = '') {
    return request(DEFAULT_FORM_HANDLER_MODIFY(gatewayPath), params)
  },
  // 流程实例流程图追踪
  trace(params) {
    return request(TRACE, params)
  },
  // 获取流程审核意见列表
  listComment(params) {
    return request(LIST_COMMENT, params)
  },
  // 获取流程上一步操作审核意见
  lastComment(params) {
    return request(LAST_COMMENT, params)
  },
  /**
   * @deprecated 请使用 defaultFormHandlerCreate 代替
   * @description 暂存草稿
   * */
  saveDraft(params) {
    return request(SAVE_PROCESS_DRAFT, params)
  },
  /**
   * @deprecated 请使用 defaultFormHandlerModify 代替
   * @description 更新流程草稿
   * */
  updateDraft(params) {
    return request(UPDATE_PROCESS_DRAFT, params)
  },
  // 删除流程草稿
  deleteDraft(params) {
    return request(DELETE_PROCESS_DRAFT, params)
  },
  // 删除草稿（流程发起时）
  deleteProcessDraftWhenStartProcess(params) {
    return request(DELETE_PROCESS_DRAFT_WHEN_START_PROCESS, params)
  },
  // 获取流程草稿列表
  getDraftList(params) {
    return request(PAGE_FIND_BY_CRITERIA, params).then(resp => resp.data)
  },
  // 获取流程草稿详情
  getDraft(params) {
    return request(GET_PROCESS_DRAFT_DETAIL, params).then(resp => resp.data)
  },
  // 流程实例流程图扩展信息获取
  getExtendGraphInfoByProcessInstanceId(params) {
    return request(GET_EXTEND_GRAPH_INFO, params)
  },
  // 流程审核实例列表
  pageFindActiveByCriteria(params) {
    return new Promise(resolve => {
      request(PAGE_FIND_ACTIVE_CRITERIA, params).then(res => {
        resolve(res.data)
      })
    })
  },
  // 流程实例流程图扩展信息获取
  pageFindManagementInstanceByCriteria(params) {
    return request(PAGE_FIND_MANAGEMENT_INSTANCE_BY_CRITERIA, params)
  },
  // 激活
  activate: function (params) {
    return request(PROCESS_INSTANCE_ACTIVATE, params)
  },
  // 挂起
  suspend: function (params) {
    return request(PROCESS_INSTANCE_SUSPEND, params)
  },
  // 挂起
  stop: function (params) {
    return request(PROCESS_INSTANCE_STOP, params)
  },
  // 挂起
  delete: function (params) {
    return request(PROCESS_INSTANCE_DELETE, params)
  },
  // 发起流程
  startProcessByDefinition: function (params) {
    return request(START_PROCESS_BY_DEFINITION, params)
  },
  // 获取流程中第一个节点的按钮列表
  getFirstActivityButtonListByProcessDefinitionId(params) {
    return request(FIRST_ACTIVITY_BUTTON_LIST, params)
      .then(res => res.data)
      .catch(_ => {})
  },
  // 流程es实例
  getFlowInstListByEs: function (params) {
    return request(FLOW_INST_LIST_BY_ES, params)
  },
  // 流程es实例
  getFlowInstListByEsAndAuth: function (params) {
    return request(FLOW_INST_LIST_BY_ES_AND_AUTH, params)
  },
  // 软删除流程实例
  softDelete: function (params) {
    return request(PROCESS_INSTANCE_SOFT_DELETE, params)
  },
  exportProcessInstance(params) {
    return new Promise((resolve, reject) => {
      request(PROCESS_INSTANCE_EXPORT, {
        ...params,
      }).then(res => {
        resolve(res)
      })
    })
  },
  // 获取营销补贴关系（分页）
  shopFlowSelectList(params) {
    return request(SHOP_FLOW_SELECT, params)
  },
  // 流程实例删除
  flowInstDeleteById(params) {
    return request(FLOW_INST_DELETE_BY_ID, params)
  },
  // 获取活动信息
  getActivityDetail(params) {
    return request(GET_ACTIVITY_DETAIL, params).then(res => res.data)
  },
}
