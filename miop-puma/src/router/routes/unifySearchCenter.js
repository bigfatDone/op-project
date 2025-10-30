import Layout from '@/layout'
export default [
  {
    path: '/unify-search-center',
    component: Layout,
    redirect: 'noRedirect',
    name: 'unifySearchCenter',
    alwaysShow: true,
    meta: {
      title: '统一查询',
      href: '/unify-search-center',
      // icon: 'unifySearch',
    },
    children: [
      {
        path: 'sql-config',
        component: () => import('@/views/unify-search-center/sql-config.vue'),
        name: 'sqlConfig',
        meta: {
          title: 'sql设置',
          affix: false,
          href: '/unify-search-center/sql-config',
          icon: 'sql',
        },
      },
    ],
  },
]
