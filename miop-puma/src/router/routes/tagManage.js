import Layout from '@/layout'
export default [
  {
    path: '/tag-manage',
    component: Layout,
    redirect: 'noRedirect',
    name: 'tagManage',
    meta: {
      title: '标签',
      href: '/tag-manage',
      // icon: 'tag',
    },
    children: [
      {
        path: 'tag-dictionary-config',
        component: () => import('@/views/tag-manage/tag-dictionary-config.vue'),
        name: 'tagDictionaryConfig',
        meta: {
          title: '标签字典配置',
          affix: false,
          href: '/tag-manage/tag-dictionary-config',
          icon: 'tag',
        },
      },
      {
        path: 'tag-example-manage',
        component: () => import('@/views/tag-manage/tag-example-manage.vue'),
        name: 'tagExampleManage',
        meta: {
          title: '标签实例管理',
          affix: false,
          href: '/tag-manage/tag-example-manage',
          icon: 'tag',
        },
      },
      {
        path: 'info-example-manage',
        component: () => import('@/views/tag-manage/info-example-manage.vue'),
        name: 'tagExampleManage',
        meta: {
          title: '词条实例管理',
          affix: false,
          href: '/tag-manage/info-example-manage',
          icon: 'tag',
        },
      },
    ],
  },
]
