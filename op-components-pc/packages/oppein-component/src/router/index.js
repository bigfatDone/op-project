import Vue from 'vue'
import VueRouter from 'vue-router'
import routesList from './routes/index'
Vue.use(VueRouter)

export const constantRoutes = [
  {
    path: '/',
    redirect: '/demo',
    meta: {
      title: 'Home'
    }
  },
  ...routesList
]
const routes = new VueRouter({
  mode: 'history',
  base: '/',
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})
export default routes
