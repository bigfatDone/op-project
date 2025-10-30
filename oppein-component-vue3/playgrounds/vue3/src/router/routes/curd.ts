export default [
  {
    path: '/curd',
    name: '快速curd',
    component: () => import('../../layout/LayoutDefault.vue'),
    children: [
      {
        path: 'list',
        name: 'CurdDemoList',
        component: () => import('../../views/curdDemo/List.vue'),
      },
      {
        path: 'detail/:type',
        name: 'CurdDemoDetail',
        component: () => import('../../views/curdDemo/Detail.vue'),
        props: true,
      },
    ],
  },
]
