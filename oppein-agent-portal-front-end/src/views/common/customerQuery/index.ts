import { useUserStore } from '@/store/modules/user'
import { useScreenInfo } from '@oppein-component-plus/hooks'

export function useUrlCustomerQuery() {
  const { userInfo } = useUserStore()
  const { lessThanSmScreen } = useScreenInfo()
  const dezhuyunReg = /dezhuyun/g

  function handleDezhuyunQuery() {
    const searchParams = new URLSearchParams()
    searchParams.append('NAME', userInfo?.name ?? '')
    searchParams.append('PHONE', userInfo?.mobile ?? '')
    searchParams.append('custom_field_1', userInfo?.orgNo ?? '')
    searchParams.append('custom_field_5', userInfo?.account ?? '')
    searchParams.append('oppeinUserId', userInfo?.id ?? '')
    if (lessThanSmScreen.value) {
      searchParams.append('side', 'mobile')
    }
    return decodeURIComponent(searchParams.toString())
  }
  function setQuery(url: string) {
    if (dezhuyunReg.test(url)) {
      return url + '&' + handleDezhuyunQuery()
    } else {
      return url
    }
  }

  return {
    setQuery,
  }
}
