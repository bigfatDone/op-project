import { createRouter, createWebHashHistory } from 'vue-router'
import routes from './routes'

import toLogin from './toLogin'

const router = createRouter({
  history: createWebHashHistory('/intelligent'),
  routes,
  scrollBehavior: () => ({ left: 0, top: 0 }),
})

router.beforeEach(toLogin)

export default router
