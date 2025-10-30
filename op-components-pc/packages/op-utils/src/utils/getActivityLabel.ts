import {
  ReqGetMAActivityTypeCacheCOListResponseItem,
  reqGetMAActivityTypeCacheCOList
} from '@src/request/mtdsbase/internal/cache/getMAActivityTypeCacheCOList/post'
import { Ref, ref } from 'vue-demi'

const activityList: Ref<null | ReqGetMAActivityTypeCacheCOListResponseItem[]> = ref(null)
function getActivityTypeSync() {
  if (!activityList.value) {
    activityList.value = []
    reqGetMAActivityTypeCacheCOList({ productType: '定制品' }).then((r) => {
      activityList.value = r
    })
  }
  return activityList
}
/**
 * 获取工厂订单促销类型的label
 * @param code
 * @returns
 */
export function getActivityTypeLabel(code: string) {
  const list = getActivityTypeSync()
  const find = list.value?.find((v) => v.value === code)
  return find ? find.label : code
}
