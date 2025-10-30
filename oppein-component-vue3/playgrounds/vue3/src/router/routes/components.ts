export default [
  {
    path: '/components',
    name: '组件',
    component: () => import('../../layout/LayoutDefault.vue'),
    children: [
      {
        path: 'opTable',
        name: 'OpTable',
        component: () => import('../../views/components-demo/OpTableDemo.vue'),
      },
      {
        path: 'opForm',
        name: 'OpForm',
        component: () => import('../../views/components-demo/OpFormDemo.vue'),
      },
      {
        path: 'opSelect',
        name: 'OpSelect',
        component: () => import('../../views/components-demo/SelecterDemo.vue'),
      },
      {
        path: 'opUpload',
        name: 'OpUpload',
        component: () => import('../../views/components-demo/OpFileUploadDemo.vue'),
      },
      {
        path: 'ucSelector',
        name: 'uc选择器',
        component: () => import('../../views/components-demo/UcSelectorDemo.vue'),
      },
    ],
  },
]
