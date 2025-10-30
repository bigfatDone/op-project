import Vue from 'vue'
import VueRouter from 'vue-router'

import setTitle from './middleware/set-window-title'
import routeQueue from '@/router/middleware/router-queue'
import routes from '@/router/routes'
import setUserInfoMenulist from './middleware/set-userinfo-menulist'
// import checkRouteAuth from './middleware/check-route-auth'
/* Layout */
import Layout from '@/layout'
import {getCookie} from "@/helper/cookieExpand";
import {getToken} from "@/services/utils";
import {loginParams} from "@/helper/constant";

/**
 * Note: sub-menu only appear when route children.length >= 1
 *
 * hidden: true                   if set true, item will not show in the sidebar(default is false)
 * alwaysShow: true               if set true, will always show the root menu
 *                                if not set alwaysShow, when item has more than one children route,
 *                                it will becomes nested mode, otherwise not show the root menu
 * redirect: noRedirect           if set noRedirect will no redirect in the breadcrumb
 * name:'router-name'             the name is used by <keep-alive> (must set!!!)
 * meta : {
    title: 'title'               the name show in sidebar and breadcrumb (recommend set)
    icon: 'svg-name'/'el-icon-x' the icon show in the sidebar
    noCache: true                if set true, the page will no be cached(default is false)
    affix: true                  if set true, the tag will affix in the tags-view
    breadcrumb: false            if set false, the item will hidden in breadcrumb(default is true)
    activeMenu: '/example/list'  if set path, the sidebar will highlight the path you set
    href: '/example/list'        必须设置，用于权限判断，当前页面的全路由path
    noAuth: true                 白名单页面，不用登录态也能访问
    divider: true                菜单列表分割线
  }
 */

/**
 * constantRoutes
 * a base page that does not have permission requirements
 * all roles can be accessed
 */
export const constantRoutes = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect/index'),
      },
    ],
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/dashboard/index'),
        name: 'Dashboard',
        meta: { title: '首页', affix: true, href: '/dashboard' },
      },
    ],
  },
  ...routes,
  {
    path: '/404',
    component: () => import('@/views/error-page/404'),
    hidden: true,
    meta: {
      noAuth: true,
    },
  },
  {
    path: '/401',
    component: () => import('@/views/error-page/401'),
    hidden: true,
    meta: {
      noAuth: true,
    },
  },
  {
    path: '/403',
    name: '403',
    component: () => import('@/views/error-page/401'),
    meta: {
      noAuth: true,
    },
  },
]

Vue.use(VueRouter)
const router = new VueRouter({
  mode: 'history',
  base: '/',
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes,
})

router.beforeEach((to, from, next) => {
  if (!getToken()) {
    return (window.location = loginParams + '&client_redirect_uri=' + encodeURIComponent(location.href))
  }
  next()
})
router.beforeEach(setUserInfoMenulist)
// router.beforeEach(checkRouteAuth)
router.beforeEach(routeQueue)
router.beforeEach(setTitle)
export default router
