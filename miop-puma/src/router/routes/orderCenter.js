import Layout from '@/layout'
export default [
  {
    path: '/order-center',
    component: Layout,
    redirect: 'noRedirect',
    name: 'orderCenter',
    alwaysShow: true,
    meta: {
      title: '订单',
      href: '/order-center',
      // icon: 'order',
    },
    children: [
      {
        path: 'order-list',
        component: () => import('@/views/order-center/order-list.vue'),
        name: 'collectList',
        meta: {
          title: '订单管理',
          affix: false,
          href: '/order-center/order-list',
          icon: 'order',
        },
      },
    ],
  },
]
