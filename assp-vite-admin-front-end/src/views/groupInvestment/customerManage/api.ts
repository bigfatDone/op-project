import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）


export async function fetchCustomerManageRecords(params: any) {
  return await request<ListData<any>>(ajax().post('investment/dealer/pageFindByCriteria').format('json'), {
    executor: '',
    displays: ["customerName","customerMobile","belongMarketClassifyName","name","channel","brandCategoryName","province","city","county","belongLineName","marketLevelName","franchiseType","createStatus","joinDateTime","id"],
    ...params,  
  })
}





