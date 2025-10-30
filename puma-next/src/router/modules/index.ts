/** 自动导入静态路由
 */
import homeRoutes from './home.ts'
const modules: Record<string, any> = import.meta.glob(['./*.ts', '!./index.ts', '!./demo.ts', '!./home.ts'], {
  eager: true,
})

/** 原始静态路由（未做任何处理） */
const routes: VabRouteRecord[] = [homeRoutes]

Object.keys(modules).forEach((key) => {
  if (!key.includes('radixes')) {
    routes.push(modules[key].default)
  }
})
export default routes

const handleRoutes = (data: VabRouteRecord[] = []) => {
  return data.reduce(
    (prev, next) => {
      if (next.children && next.children.length > 0) {
        prev.routePathList.push(...handleRoutes(next.children).routePathList)
        prev.routePathMap = {
          ...prev.routePathMap,
          ...handleRoutes(next.children).routePathMap,
        }
      }
      prev.routeList.push(next)
      prev.routePathList.push(next.path)
      prev.routePathMap[next.path] = { ...next }
      return prev
    },
    { routeList: [], routePathList: [], routePathMap: {} } as {
      routeList: VabRouteRecord[]
      routePathList: string[]
      routePathMap: Record<string, VabRouteRecord>
    }
  )
}
const data = handleRoutes(routes)
data.routeList.push({
  path: '/:pathMatch(.*)*',
  redirect: '/404',
  name: 'NotFound',
  meta: {
    title: '404',
    hidden: true,
  },
})
export const asyncRoutes = data.routeList
export const routePathList = data.routePathList
export const routePathMap = data.routePathMap
export const constantRoutes: VabRouteRecord[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('/@/views/login/Login.vue'),
    meta: {
      hidden: true,
    },
  },
  {
    path: '/redirect',
    name: 'Redirect',
    component: () => import('/@/views/redirect/Redirect.vue'),
    meta: {
      hidden: true,
    },
  },
  {
    path: '/403',
    name: '403',
    component: () => import('/@/views/error/403.vue'),
    meta: {
      hidden: true,
    },
  },
  {
    path: '/404',
    name: '404',
    component: () => import('/@/views/error/404.vue'),
    meta: {
      hidden: true,
    },
  },
]
