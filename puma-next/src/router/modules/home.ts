import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/',
  name: 'Root',
  component: Layout,
  redirect: '/dashboard',
  meta: {
    title: '首页',
    icon: 'home-2-line',
    levelHidden: true,
  },
  children: [
    {
      path: 'dashboard',
      name: 'Dashboard',
      component: () => import('/@/views/index/index.vue'),
      meta: {
        title: '工作台',
        icon: 'home-2-line',
        noClosable: true,
      },
    },
  ],
} as VabRouteRecord
