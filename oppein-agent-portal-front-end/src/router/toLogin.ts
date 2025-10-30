import { ref } from 'vue'
import { RouteLocationNormalized } from 'vue-router'
export const routerLoginStatus = ref(false)
// FIXME: 登录逻辑暂时下载这里，后续要写在route守卫里
import { useGetUserInfo } from '@/composables/useLogin'
import { useRedirect } from '@/composables/useRedirect'

const { setRedirectUrl } = useRedirect()
export default async (to: RouteLocationNormalized) => {
  if (to.meta.noAuth) {
    routerLoginStatus.value = true
    return
  }
  if (to.name === 'RedirectLogin') {
    setRedirectUrl(to)
  }
  const flag = await useGetUserInfo(to)
  routerLoginStatus.value = !!flag
  return !!flag
}
