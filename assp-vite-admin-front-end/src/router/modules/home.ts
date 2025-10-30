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
    ucPermission: false,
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
        ucPermission: false,
      },
    },
    {
      path: 'statisticalReport',
      name: 'StatisticalReport',
      component: () => import('/@/views/index/statisticalReport.vue'),
      meta: {
        title: '报表',
        noClosable: true,
        ucPermission: false,
      },
    },
    {
      path: 'subAppTest',
      name: 'SubAppTest',
      component: () => import('/@/views/subApp/index.vue'),
      meta: {
        title: '子应用测试',
        subAppRoute: {
          path: '/fieldsList',
          name: 'FieldsList',
        },
        ucPermission: false,
      },
    },
  ],
} as VabRouteRecord
