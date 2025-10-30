/**
 * @description router全局配置，如有必要可分文件抽离，其中asyncRoutes只有在intelligence模式下才会用到，pro版只支持remixIcon图标，具体配置请查看vip群文档
 */
import { Message } from '@element-plus/icons-vue'
import type { App } from 'vue'
import type { RouteRecordName, RouteRecordRaw } from 'vue-router'
import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import { constantRoutes } from './modules'
import { getMenuListTree } from '/@/api/router.ts'
import { base, isHashRouterMode } from '/@/config'
import { setupPermissions } from '/@/router/permissions'
import { useUserStore } from '/@/store/modules/user.ts'
import SubAppView from '/@/views/subApp/index.vue'
import Layout from '/@vab/layouts/index.vue'

const router = createRouter({
  history: isHashRouterMode ? createWebHashHistory(base) : createWebHistory(base),
  routes: constantRoutes as RouteRecordRaw[],
})

const fatteningRoutes = (routes: VabRouteRecord[]): VabRouteRecord[] => {
  return routes.flatMap((route) => {
    return route.children ? fatteningRoutes(route.children) : route
  })
}

const addRouter = (routes: VabRouteRecord[]) => {
  routes.forEach((route: VabRouteRecord) => {
    if (!router.hasRoute(route.name)) router.addRoute(route as RouteRecordRaw)
    if (route.children) addRouter(route.children)
  })
}

export const resetRouter = (routes: VabRouteRecord[] = constantRoutes) => {
  routes.map((route: VabRouteRecord) => {
    if (route.children) route.children = fatteningRoutes(route.children)
  })
  router.getRoutes().forEach((route) => {
    if (route.name) {
      const routeName: RouteRecordName = route.name
      router.hasRoute(routeName) && router.removeRoute(routeName)
    }
  })
  addRouter(routes)
}

function createPageLoading() {
  const figure = document.createElement('figure')
  ;['dot white', 'dot', 'dot', 'dot', 'dot'].forEach((className) => {
    const div = document.createElement('div')
    div.className = className
    figure.appendChild(div)
  })
  document.body?.appendChild(figure)
}

// 登录用户后，获取菜单数据并动态添加路由
export const createRouterInstance = async function (app: App<Element>) {
  // 创建页面加载效果
  createPageLoading()
  // API获取后端路由 ASSP 菜单接口
  // const routesFromBackend = await getAllMenu().then((res:any) => {
  //   return res.data.value
  // });
  // 通过用户信息查询菜单
  const userStore = useUserStore()
  const { getUserData: userInfo } = storeToRefs(userStore)
  if (!userInfo.value || !userInfo.value?.userId) {
    await userStore.getUserInfo()
  }
  // API获取后端路由 UC
  if (!userInfo.value?.userId) return Message.error('获取用户信息失败！')
  const routesFromBackend = await getMenuListTree(userInfo.value?.userId)
    .then((res: any) => res.data.data[0].children.filter((_: any) => _.name !== '首页'))
    .catch((_) => {
      // 获取菜单权限失败！
    })

  // console.log('routesFromBackend:::::::::::::::::::::::::::::::::::::::', routesFromBackend)
  // 递归函数，用于处理嵌套路由
  function buildRoutes(routes: VabRouteRecord[], component: any, prefix = '/'): VabRouteRecord[] {
    return routes
      .filter((route) => !!route.routeName && route.type === 'menu')
      .map((route) => {
        const { children, ...rest } = route
        // 修复路径拼接逻辑
        const _path = prefix === '/' ? `/${rest.routeName}` : `${rest.routeName}`
        // console.log('_path_path_path_path_path:', _path)
        // 修复 meta 中的 path 拼接逻辑
        // const metaPath = rest.href[0] === '/' ? rest.href : `/${rest.href}`;
        return {
          name: rest.routeName,
          path: _path,
          meta: {
            title: rest.name,
            // icon: 'home-2-line',
            hidden: rest.isShow == 0,
            path: rest.href,
            // target: isExternal(rest.href) ? '_blank' : false,
          },
          component,
          children: children ? buildRoutes(children, SubAppView, '') : [], // 使用 _path 作为新的前缀
        }
      })
  }
  // 处理后端路由
  const routes = buildRoutes(routesFromBackend, Layout)
  // console.log('routes:::::::::::::::::::::::::::::::::::::::', routes)//...constantRoutes
  let _routes: RouteRecordRaw[] = []
  // console.log('RouteRecordRaw:::::::::::::::::::::::::::::::::::::::', _routes)

  const router = createRouter({
    history: isHashRouterMode ? createWebHashHistory(base) : createWebHistory(base),
    routes: _routes as RouteRecordRaw[],
  })
  setupPermissions(router)
  app.use(router)
  return router
}

export const setupRouter = (app: App<Element>) => {
  // if (authentication === 'intelligence') addRouter(asyncRoutes)
  // 使用后端路由时防止出现[Vue Router warn]: No match found for location with path "/index"报黄，
  // 未经全面测试请谨慎使用！建议注释掉else if中的代码，
  // else if (authentication === 'all' && isHashRouterMode) {
  //   let path = window.location.hash.slice(1)
  //   if (path === '/') path = '/index'
  //   const words = path.split('/')
  //   const lastWord: any = words.at(-1)
  //   const name = lastWord.charAt(0).toUpperCase() + lastWord.slice(1)
  //   router.addRoute({
  //     path,
  //     name,
  //     component: () => import('/@/views/index/index.vue'),
  //   })
  // }
  setupPermissions(router)
  app.use(router)
  return router
}

export default router
