import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）


export async function fetchMsgCenterAppRecords(params: any) {
  return await request<ListData<any>>(ajax().post('smartQuery').format('json'), {
    executor: 'clientPageFindByCriteria',
    displays: ["id","userId","userName","phone","terminal","terminalOS","terminalOSVersion","clientId","clientAlias","createDt","lastUpdateDt"],
    ...params,  
  })
}





