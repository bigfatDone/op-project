import { useLoginStore } from "~~/stores/login"
export function useSystemType() {
  const gruopList = ['PUMA']
  const loginStore = useLoginStore()
  const isGroupSystem = computed(() => {
    return gruopList.includes(loginStore.loginQuery?.AppCode || '')
  })
  const defaultOrganization = computed(() => {
    return isGroupSystem.value ? 'oppein.com': ''
  })

  return {
    isGroupSystem,
    defaultOrganization
  }
}