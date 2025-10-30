import { computed, ref } from 'vue-demi'
import { getCurrentUser } from './currentUser'

/** 当前用户是集团用户 */
export const currentUserIsGroup = computed(() => {
  const current = getCurrentUser()
  return current.value?.orgId === '1'
})
