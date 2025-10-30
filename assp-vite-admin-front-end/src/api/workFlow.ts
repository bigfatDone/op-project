import { AjaxConfig, request } from '@oppein-component-plus/services'
import { WORK_FLOW } from './constract'

const ajax = () => new AjaxConfig()

interface BatchOperateSubsidyParams {
  taskList: Array<{
    processInstanceId: string
    taskId: string
  }>
}
/**
 *  批量操作流程单据
 * @param params
 * @returns
 */
export async function batchOperateSubsidy(params: BatchOperateSubsidyParams) {
  return await request<any>(ajax().post(`${WORK_FLOW}/task/batch/apply`).format('json'), params)
}
