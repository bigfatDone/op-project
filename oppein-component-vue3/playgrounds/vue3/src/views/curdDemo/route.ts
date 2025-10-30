export default [
  {
    path: '/curd',
    name: '快速curd',
    component: () => import('../../layout/LayoutDefault.vue'),
    children: [
      {
        path: 'list',
        name: 'List',
        component: () => import('../../views/curdDemo/List.vue'),
      },
      {
        path: 'detail',
        name: 'Detail',
        component: () => import('../../views/curdDemo/Detail.vue'),
      },
    ],
  },
]
