import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）
export async function createMsgcenterNotice(params: any) {
  return await request<any>(ajax().post('msgcenter/notice/create').format('json'), params)
}

export async function updateMsgcenterNotice(params: any) {
  return await request<any>(ajax().post('msgcenter/notice/modify').format('json'), params)
}

export async function fetchMsgcenterNoticeRecords(params: any) {
  return await request<ListData<any>>(ajax().post('msgcenter/smartQuery').format('json'), {
    executor: 'noticePageFindByCriteria',
    displays: [
      'traceId',
      'messageId',
      'sysPlatform',
      'sysModule',
      'sysNode',
      'title',
      'content',
      'msgType',
      'sender',
      'senderId',
      'receiver',
      'receiverId',
      'clientId',
      'businessLabel',
      'businessId',
      'channel',
      'pushResult',
      'pushDt',
      'pushTerminal',
      'pushTerminalOS',
      'createDt',
      'lastUpdateDt',
      'expireDt',
      'pushTypeCode',
    ],
    ...params,
  })
}

export async function deleteMsgcenterNotice(params: any) {
  return await request<any>(ajax().post('msgcenter/notice/delete').format('json'), params)
}
