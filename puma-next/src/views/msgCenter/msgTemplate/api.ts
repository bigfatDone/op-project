import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）
export async function createMsgcenterMessageTemplate(params: any) {
  return await request<any>(ajax().post('msgcenter/messageTemplate/create').format('json'), params)
}

export async function updateMsgcenterMessageTemplate(params: any) {
  return await request<any>(ajax().put('msgcenter/messageTemplate/modify').format('json'), params)
}
export async function getMessageTemplateById(id: string) {
  return await request<any>(ajax().get(`msgcenter/messageTemplate/${id}/get`).format('json'), {}).then((response) => {
    if (response.status) {
      response.data.pushTypeList.map((item: any) => {
        item.channelType_channel_pushType = [item.channelType, item.channel]
        return item
      })
    }
    return response
  })
}

export async function fetchMsgcenterMessageTemplateRecords(params: any) {
  return await request<ListData<any>>(ajax().post('msgcenter/smartQuery').format('json'), {
    executor: 'messageTemplatePageFindByCriteria',
    displays: [
      'sysPlatform',
      'sysModule',
      'sysNode',
      'title',
      'content',
      'businessLabel',
      'channels',
      'msgDelayType',
      'planPushDt',
      'priority',
      'description',
      'creator',
      'creatorId',
      'createDt',
      'lastUpdator',
      'lastUpdatorId',
      'lastUpdateDt',
      'cron',
      // 'offlineMsgPushEffectiveDay',
      // 'newMsgSaveEffectiveDay',
      'timing',
      'timingPeriod',
      'pushType',
      // 'officialAccountTemplate',
      'threshold',
    ],
    ...params,
  })
}

export async function deleteMsgcenterMessageTemplate(params: any) {
  // TODO 请求暂时不支持 delete 方法需要扩展
  return await request<any>(ajax().post('msgcenter/messageTemplate/delete').format('json'), params)
}

export async function fetchPushTypeData(params: any) {
  return await request<any>(ajax().post('msgcenter/push/type/fetchPushTypeData').format('json'), params)
}
