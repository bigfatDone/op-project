import { Ref, ref } from '@vue/composition-api'
import { SelectLine, reqSelectLineById } from '@src/request/ucenterapi/internal/line/selectLineById/get'
import { cacheResponseHasReactiveFactory } from './cacheResponseHasReactive'

const cacheResponseHasReactive = cacheResponseHasReactiveFactory<SelectLine>(async (id, cacheResponse) => {
  const res = await reqSelectLineById(id as string)
  if (!cacheResponse?.value || cacheResponse.value.id !== res.id || cacheResponse.value.name !== res.name) {
    cacheResponse.value = res
  }
})
/**
 * 获取线别名称，转义中显示id，没有线别名称显示'该线别没有维护名称'
 * @param id
 * @returns
 */
export function transSelectLine(id: string) {
  const selectLine = cacheResponseHasReactive(id)
  return selectLine?.value ? selectLine?.value?.name || `线别id：${id}没有维护名称` : id
}
