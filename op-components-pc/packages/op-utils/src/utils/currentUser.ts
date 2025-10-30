import { UserCO, reqGetCurrentUser } from '@src/request/ucenterapi/uc/internal/common/getCurrentUser/get'
import { Ref, ref } from 'vue-demi'

const currentUser: Ref<null | UserCO> = ref(null)
/** 同步获取当前用户数据 */
export function getCurrentUser() {
  if (!currentUser.value) {
    reqGetCurrentUser().then((user) => (currentUser.value = user))
  }
  return currentUser
}
