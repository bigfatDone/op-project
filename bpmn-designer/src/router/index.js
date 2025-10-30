import Vue from 'vue';
import Router from 'vue-router';
import Home from '@/views/home';
import routes from './routes';
import { setAuthToken } from './middleware';
import NotFoundComponent from "@/views/NotFoundComponent";

Vue.use(Router);

export const router = new Router({
  scrollBehavior: () => ({ y: 0 }),
  mode: 'history',
  routes: [
    {
      path: '/',
      name: 'home',
      hidden: true,
      meta: {
        title: '流程管理',
        isClient: true
      },
      redirect: '/client/todoTaskList',
    },
    {
      path: '/manager',
      name: 'manager',
      hidden: true,
      meta: {
        title: '流程管理',
      },
      redirect: '/flow/model-manager',
    },
    ...routes,
    { path: '*',
      hidden: true,
      component: NotFoundComponent
    }
  ],
});

// 路由守卫
router.beforeEach(setAuthToken);
export default router;
