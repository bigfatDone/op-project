import { useLoginStore ,loginQuery } from "~~/stores/login"
export default defineNuxtRouteMiddleware(async (to, from) => {
  const loginStore = useLoginStore()
  loginStore.setSubAppCode(to.query.AppCode as string, to.query.SubAppCode as string)

  if(to.path === '/') {
    const {query} = to
    return navigateTo({
      path:'/login',
      query
    })
  }
  if(to.path === '/login') {
    const { query } = to
    if(query.AppCode && query.SubAppCode && query.client_id) {
      loginStore.setLoginQuery(query as loginQuery)
      const newQuery = usePick(query, ['client_redirect_uri', 'err_code'])
      if(process.server) return
      await loginStore.getClientConfig()
      return navigateTo({
        path: '/login',
        query: newQuery
      })
    }
  }
})