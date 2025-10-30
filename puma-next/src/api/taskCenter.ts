import request from '/@/utils/request'

export function getTodoList(data: any, ignoreDataWorkFlow: boolean = false) {
  return request({
    url: `/assp-portal-eureka/runtime/task/v1/getTodoList${
      ignoreDataWorkFlow ? "?ignoreData=workFlow" : ""
    }`,
    method: 'post',
    data,
  })
}
export function getDoneInstList(data: any) {
  return request({
    url: `/assp-portal-eureka/runtime/instance/v1/getDoneInstList`,
    method: 'post',
    data,
  })
}
export function getNoticeTodoReadList(data: any) {
  return request({
    url: `/assp-portal-eureka/runtime/task/v1/getNoticeTodoReadList`,
    method: 'post',
    data,
  })
}
export function getNoticeDoneReadList(data: any) {
  return request({
    url: `/assp-portal-eureka/runtime/task/v1/getNoticeDoneReadList`,
    method: 'post',
    data,
  })
}
// 我的申请
export function myRequest(data: any) {
  return request({
    url: `/assp-portal-eureka/runtime/instance/v1/myRequest`,
    method: 'post',
    data,
  })
}
// 我的申请草稿
export function draftProcessInstancePage(data: any) {
  return request({
    url: `/assp-portal-eureka/runtime/instance/v1/draftProcessInstancePage`,
    method: 'post',
    data,
  })
}
// 我的传阅
export function getMyNoticeReadList(data: any) {
  return request({
    url: `/assp-portal-eureka/runtime/task/v1/getMyNoticeReadList`,
    method: 'post',
    data,
  })
}
// 我的转办
export function getDelegate(data: any) {
  return request({
    url: `/assp-portal-eureka/runtime/task/v1/getDelegate`,
    method: 'post',
    data,
  })
}
export function removeInstanceById(params: any) {
  return request({
    url: `/assp-portal-eureka/runtime/instance/v1/remove`,
    method: 'post',
    params,
  })
}
export function taskCategoryList(params = {}) {
  return request({
    url: `/assp-portal-eureka/runtime/task/v1/taskCategoryList`,
    method: 'get',
    params,
  })
}
export function getByAlias(params = {alias: "taskListFiledConf"}) {
  return request({
    url: `/assp-portal-eureka/sys/sysProperties/v1/getByAlias`,
    method: 'get',
    params,
  })
}
