import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes'

const contractRoute = [
  {
    path: '/',
    name: 'Home',
    redirect: '/home',
  },
]

const allRoutes = [...routes, ...contractRoute]

const router = createRouter({
  history: createWebHistory(),
  routes: allRoutes,
  scrollBehavior: () => ({ left: 0, top: 0 }),
})

export default router
