import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）

export async function fetchCustomerFollowListRecords(params: any) {
  return await request<ListData<any>>(ajax().post('investment/smartQuery').format('json'), {
    executor: 'followRecordSearchConditionQryExe',
    displays: [
      'customerName',
      'customerMobile',
      'staffName',
      'staffNo',
      'type',
      'followDt',
      'situationDesc',
      'nextStep',
      'nextStepRemindDt',
      'followPersonName',
      'createDt',
      'belongMarketClassifyName',
      'channel',
      'brandCategoryName',
      'province',
      'city',
      'county',
      'sourceChannel',
      'potentialCustomerId',
    ],
    ...params,
  })
}
