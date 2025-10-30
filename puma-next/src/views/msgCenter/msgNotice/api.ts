import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）


export async function fetchMsgcenterSmsNoticeRecords(params: any) {
  return await request<ListData<any>>(ajax().post('msgcenter/notice/pageSmsNotice').format('json'), {
    executor: '',
    displays: ["traceId","sysPlatform","sysModule","sysNode","receiverId","title","content","pushResult","createDt","lastUpdateDt"],
    ...params,  
  })
}





