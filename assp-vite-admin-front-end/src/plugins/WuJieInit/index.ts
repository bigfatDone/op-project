import type { App } from 'vue'
import WujieVue from 'wujie-vue3'
import { useTempCashStore } from '/@/store/modules/tempCash.ts'
import { getOauth2AccessToken, redirectToLogin } from '/@/utils/query.ts'

const { preloadApp, bus } = WujieVue
export const WuJieInit = (app: App<Element>) => {
  if (import.meta.env.VITE_APP_WUJI_STATUS !== 'usable') return
  // 在 xxx-sub 路由下子应用将激活路由同步给主应用，主应用跳转对应路由高亮菜单栏
  bus.$on('sub-route-change', (...args: any[]) => {
    console.log('sub-route-change', ...args)
  })

  bus.$on('auth-state', (data: any) => {
    redirectToLogin()
  })

  const props = {
    // jump: (name: string) => {
    //   router.push({ name });
    // },
    'Oauth2-AccessToken': getOauth2AccessToken(),
  }

  preloadApp({
    name: 'assp',
    url: import.meta.env.VITE_APP_SUB_APP_ASSP,
    alive: true,
    exec: true,
    props,
  })
  // preloadApp({
  //   name: "asspSubApp",
  //   url: import.meta.env.VITE_APP_SUB_APP_ASSP,
  //   exec: true,
  //   props
  // })
}

export const setWuJieEventBus = (router: any) => {
  if (import.meta.env.VITE_APP_WUJI_STATUS !== 'usable') return
  const tempCashStore = useTempCashStore()
  const { setTempCash } = tempCashStore
  // 监听子路由变化
  bus.$on('create-route', ({ to, from, currentRouteInfo }: any) => {
    console.info('子应用路由变化', to, from, currentRouteInfo)
    const id = Date.now().toString()
    setTempCash(to, id)
    router.push({ name: currentRouteInfo.name, query: { routeId: id, push: '1' } })
  })
}

export function wujieEmit(name: string, data: any) {
  if (import.meta.env.VITE_APP_WUJI_STATUS !== 'usable') return
  bus.$emit(name, data)
}
