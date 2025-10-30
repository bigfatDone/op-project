import Layout from '@/layout'
export default [
  {
    path: '/user-behavior',
    component: Layout,
    redirect: 'noRedirect',
    name: 'behaviorCenter',
    meta: {
      title: '用户行为',
      href: '/user-behavior',
      // icon: 'userBehavior',
    },
    children: [
      {
        path: 'collect-manage',
        component: () => import('@/views/user-behavior/collect-manage.vue'),
        name: 'collectManage',
        meta: {
          title: '用户收藏管理',
          affix: false,
          href: '/user-behavior/collect-manage',
          icon: 'menu',
        },
      },
      {
        path: 'behavior-manage',
        component: () => import('@/views/user-behavior/behavior-manage.vue'),
        name: 'behaviorManage',
        meta: {
          title: '用户行为管理',
          affix: false,
          href: '/user-behavior/hehavior-manage',
          icon: 'menu',
        },
      },
      {
        path: 'behavior-error-log',
        component: () => import('@/views/user-behavior/behavior-error-log.vue'),
        name: 'behaviorErrorDataLog',
        meta: {
          title: '行为错误日志',
          affix: false,
          href: '/user-behavior/behavior-error-log',
          icon: 'menu',
        },
      },
    ],
  },
]
