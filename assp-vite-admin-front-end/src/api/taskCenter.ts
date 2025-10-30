import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

export function getTodoList(data: any, ignoreDataWorkFlow = false) {
  return request<any>(
    ajax()
      .post(`/assp-portal-eureka/runtime/task/v1/getTodoList${ignoreDataWorkFlow ? '?ignoreData=workFlow' : ''}`)
      .format('json'),
    data
  )
}
export function getDoneInstList(data: any) {
  return request<any>(ajax().post('/assp-portal-eureka/runtime/instance/v1/getDoneInstList').format('json'), data)
}
export function getNoticeTodoReadList(data: any) {
  return request<any>(ajax().post('/assp-portal-eureka/runtime/task/v1/getNoticeTodoReadList').format('json'), data)
}
export function getNoticeDoneReadList(data: any) {
  return request<any>(ajax().post('/assp-portal-eureka/runtime/task/v1/getNoticeDoneReadList').format('json'), data)
}
// 我的申请
export function myRequest(data: any) {
  return request<any>(ajax().post('/assp-portal-eureka/runtime/instance/v1/myRequest').format('json'), data)
}
// 我的申请草稿
export function draftProcessInstancePage(data: any) {
  return request<any>(ajax().post('/assp-portal-eureka/runtime/instance/v1/draftProcessInstancePage').format('json'), data)
}
// 我的传阅
export function getMyNoticeReadList(data: any) {
  return request<any>(ajax().post('/assp-portal-eureka/runtime/task/v1/getMyNoticeReadList').format('json'), data)
}
// 我的转办
export function getDelegate(data: any) {
  return request<any>(ajax().post('/assp-portal-eureka/runtime/task/v1/getDelegate').format('json'), data)
}
export function removeInstanceById(params: any) {
  return request<any>(ajax().post('/assp-portal-eureka/runtime/instance/v1/remove').format('json'), params)
}
export function taskCategoryList(params = {}) {
  return request<any>(ajax().get('/assp-portal-eureka/runtime/task/v1/taskCategoryList').format('json'), params)
}
export function getByAlias(params = { alias: 'taskListFiledConf' }) {
  return request<any>(ajax().get('/assp-portal-eureka/sys/sysProperties/v1/getByAlias').format('json'), params)
}
