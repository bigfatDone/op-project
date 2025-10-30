import type { Ref } from 'vue'
import { ref } from 'vue'
import { request } from '@oppein-component-plus/services'
import type { UserInfo } from '@oppein-component-plus/services'

export function useUserInfo(platformType: string, config: { mode: 'sync' | 'async' } = { mode: 'async' }) {
  const userInfo: Ref<UserInfo | undefined> = ref()

  async function getUserInfo() {
    if (userInfo.value) {
      return userInfo.value
    }
    const { status, data } = await request<UserInfo, any>('GET_USER_INFO', { platformType })
    if (status) {
      userInfo.value = data
    }
    return userInfo.value
  }

  if (!platformType) {
    console.error('platformType is required')
  }

  if (config.mode === 'async') {
    getUserInfo()
  }

  return {
    userInfo,
    getUserInfo,
  }
}
