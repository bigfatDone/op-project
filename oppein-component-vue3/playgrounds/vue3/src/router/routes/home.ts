export default [
  {
    path: '/hooks',
    name: 'hooks方法',
    component: () => import('../../layout/LayoutDefault.vue'),
    children: [
      {
        path: 'useDict',
        name: 'useDict',
        component: () => import('../../views/hooks/UseDictDemo.vue'),
      },
      {
        path: 'useCreateApi',
        name: 'useCreateApi',
        component: () => import('../../views/hooks/UseCreateApi.vue'),
      },
      {
        path: 'useUcPermission',
        name: 'useUcPermission',
        component: () => import('../../views/hooks/UseUcPermission.vue'),
      },
    ],
  },
]
