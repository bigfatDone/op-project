import { post, get, req } from '@/utils/http'
import {
  pageIndex,
  CarouselItem,
  LatestTodo,
  TodoTaskItem,
  MessageParam,
  MessageItem,
  TodoTask,
  pageIndex1,
  AppActivityItem,
  SubsidiesActivityParams,
  pageIndex2,
  SubsidiesActivityItem,
  ActivityCommonParams,
  ActivityCommonPost,
  ActivityCommonItem,
  ActivityInstanceItem,
  ActivityInstanceParams,
  SubsidyListParams,
  SubsidyListItem,
  MaterialsParams,
  DjCheckParams,
  DjCheckRes,
  CreateDistributor,
} from './module/getType'
import { ResData } from '@/utils/http/result'

export const getCarousel = (params: pageIndex = { pageNo: 1, pageSize: 10 }) =>
  post<CarouselItem[]>('/intelligent/messageTodo/carousel', params)

export const getLatestMessage = (params: pageIndex = { pageNo: 1, pageSize: 10 }) =>
  post<LatestTodo>('/intelligent/messageTodo/latestMessage', params)

export const getLatestTodo = (params: pageIndex = { pageNo: 1, pageSize: 10 }) =>
  post<LatestTodo>('/intelligent/messageTodo/latestTodo', params)

export const getTodoTask = (params: pageIndex1) =>
  post<TodoTask<TodoTaskItem>>('/assp-portal-eureka/runtime/task/v1/getTodoTask', params, {
    headers: { 'Content-Type': 'application/json;charset=UTF-8' },
  })

export const getMessageList = (params: MessageParam, receiverId: string) =>
  post<TodoTask<MessageItem>>(`/msgcenter/message/${receiverId}/pageFind`, params, {
    headers: { 'Content-Type': 'application/json;charset=UTF-8' },
  })

export const msgNoticeRead = (params: { messageIds: string[] }) =>
  req<ResData<any>>('PUT', '/msgcenter/msgNotice/read', params, {
    headers: { 'Content-Type': 'application/json;charset=UTF-8' },
  })

export const appActivityList = () => get<AppActivityItem[]>('/intelligent/activity/list', null)

export const getSubsidiesActivity = (params: SubsidiesActivityParams) =>
  post<ActivityCommonPost<SubsidiesActivityItem>>(
    '/assp-portal-eureka/assp/subsidiesActivity/v1/activityFillList',
    params
  )

export const getActivityCommon = (params: ActivityCommonParams) =>
  req<ActivityCommonPost<ActivityCommonItem>>(
    'POST',
    '/assp-portal-eureka/assp/activityCommon/v1/list',
    params
  )

export const getMaterialsList = (params: MaterialsParams) =>
  get<pageIndex2<AppActivityItem>>('/intelligent/activity/promotion', params)

export const activityInstancePage = (params: ActivityInstanceParams) =>
  post<pageIndex2<ActivityInstanceItem>>('/comprehensive/activity/page', params)

export const getSubsidyList = (params: SubsidyListParams) =>
  req<ActivityCommonPost<SubsidyListItem>>(
    'POST',
    '/assp-portal-eureka/assp/activityCommon/v1/getSubsidyList',
    params
  )

export const djCheck = (params: DjCheckParams) =>
  get<DjCheckRes>('/assp-portal-eureka/assp/djsInfo/v1/djCheck', params)

// 首页常用获取自定义菜单
export const getCommonlyMenuListByUserId = (data: { userId: string; module: string }) =>
  get('/ucenterapi/internal/menu/getCommonlyMenuListByUserId', data)
// 保存自定义菜单
export const saveUserCommonlyMenuListToPost = (data: Object) =>
  post('ucenterapi/internalMtdsApp/menu/saveUserCommonlyMenuListToPost', data)
// 获取活动
export const activitySearch = (params: { searchKey: string }) =>
  get('/intelligent/activity/activitySearch', params)

// 查询分销商号码列表
export const getDistributorsList = (params: {
  activityId: string
  distributorKeyword: string
  classifyCode: string
  deleted: number
}) => post('/apply/distributors/pageFindByCriteria', params)
// 删除分销商号码
export const deleteDistributors = (params: string[]) => post('/apply/distributors/delete', params)
// 创建分销商号码
export const creatDistributors = (params: CreateDistributor) =>
  post('/apply/distributors/create', params)
// 获取流程填报列表
export const getActiveList: any = (params: any) =>
  post('workflow/processInstance/v2/pageFindActive', params)
// 批量审核通过
export const batchApply: any = (params: { taskList: any[] }) =>
  post('/workflow/task/batch/apply', params)
// 批量终止
export const batchStop: any = (params: any[]) =>
  post('/workflow/processInstance/stop/batch', params)
//获取账户是否绑定飞书
export const checkAccountIsBind = (mobileList: string[], corpNo: string) =>
  post('/ucenterapi/internal/account/feishu/checkAccountIsBind', {
    mobileList,
    corpNo,
  })
//初始化飞书席位申请
export const initSeatApply = (orgNo: string) =>
  get('/ucenter/fs/seat/management/init', { orgNo })
