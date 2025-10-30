import type { App } from 'vue'
import WujieVue from 'wujie-vue3'
import { useTempCashStore } from '/@/store/modules/tempCash.ts'
import { getOauth2AccessToken, redirectToLogin } from '/@/utils/query.ts'
import { useUserStore } from "/@/store/modules/user.ts";
import config from "/@/config";
import { appCode } from "/@/config/app.config";

const { preloadApp, bus } = WujieVue
export const WuJieInit = (app: App<Element>) => {
  // if (import.meta.env.VITE_APP_WUJI_STATUS !== 'usable') return TODO 暂时禁用此设置
  // 在 xxx-sub 路由下子应用将激活路由同步给主应用，主应用跳转对应路由高亮菜单栏
  bus.$on('sub-route-change', function () {
    console.log('sub-route-change', ...arguments)
  })

  const { logout } =  useUserStore()
  bus.$on('auth-state', (data: any) => {
    console.log("--------auth-state--------", data);
    logout()
    redirectToLogin()
  })

  const props = {
    // jump: (name: string) => {
    //   router.push({ name });
    // },
    'Oauth2-AccessToken': getOauth2AccessToken(),
  }

  preloadApp({
    name: appCode as string,
    url: config.subAppPumaUrl,
    alive: true,
    exec: true,
    props,
  })
}

export const setWuJieEventBus = (router: any) => {
  if (import.meta.env.VITE_APP_WUJI_STATUS !== 'usable') return
  const tempCashStore = useTempCashStore()
  const { setTempCash } = tempCashStore
  // 监听子路由变化
  bus.$on('create-route', ({ to, from, currentRouteInfo }: any) => {
    console.info('子应用路由变化', to, from, currentRouteInfo)
    const id = new Date().getTime().toString()
    setTempCash(to, id)
    router.push({ name: currentRouteInfo.name, query: { routeId: id, push: '1' } })
  })
}
