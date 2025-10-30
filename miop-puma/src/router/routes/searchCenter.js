import Layout from '@/layout'
export default [
  {
    path: '/search-center',
    component: Layout,
    redirect: 'noRedirect',
    name: 'searchCenter',
    alwaysShow: true,
    meta: {
      title: '搜索',
      href: '/search-center',
      // icon: 'search',
    },
    children: [
      {
        path: 'project-list',
        component: () => import('@/views/search-center/project-list.vue'),
        name: 'searchProjectList',
        meta: {
          title: '项目管理',
          affix: false,
          href: '/search-center/project-list',
          icon: 'list',
        },
      },
      {
        path: 'project-detail/:id',
        hidden: true,
        component: () => import('@/views/search-center/project-detail.vue'),
        name: 'searchProjectDetail',
        meta: {
          title: '项目详情',
          affix: false,
          href: '/search-center/project-detail',
          icon: 'detail',
        },
      },
    ],
  },
]
