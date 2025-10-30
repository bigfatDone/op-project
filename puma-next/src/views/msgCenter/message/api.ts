import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）
export async function createMsgcenterMessage(params: any) {
  return await request<any>(ajax().post('msgcenter/message/create').format('json'), params)
}

export async function updateMsgcenterMessage(params: any) {
  return await request<any>(ajax().post('msgcenter/message/modify').format('json'), params)
}

export async function fetchMsgcenterMessageRecords(params: any) {
  return await request<ListData<any>>(ajax().post('msgcenter/smartQuery').format('json'), {
    executor: 'messagePageFindByCriteria',
    displays: [
      'traceId',
      'sysPlatform',
      'sysModule',
      'sysNode',
      'title',
      'content',
      // 'sender',
      // 'senderId',
      // 'receiver',
      // 'receiverId',
      // 'businessLabel',
      // 'businessLabelName',
      // 'businessId',
      // 'msgStatus',
      // 'msgStatusName',
      // 'msgUrgencyLevel',
      // 'msgUrgencyLevelName',
      // 'msgType',
      // 'msgTypeName',
      'priority',
      'createDt',
      'lastUpdateDt',
      // 'expireDt',
      // 'newMsgSaveEffectiveDay',
      // 'userBizType',
    ],
    ...params,
  })
}

export async function deleteMsgcenterMessage(params: any) {
  return await request<any>(ajax().post('msgcenter/message/delete').format('json'), params)
}
