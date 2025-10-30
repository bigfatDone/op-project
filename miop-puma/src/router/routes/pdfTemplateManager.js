import Layout from '@/layout'
export default [
  {
    path: '/infomation-template',
    component: Layout,
    redirect: 'noRedirect',
    name: 'infomationTemplateManager',
    alwaysShow: true,
    meta: {
      title: '信息模板管理',
      href: '/infomation-template',
      // icon: 'form',
    },
    children: [
      {
        path: 'pdf-manager',
        component: () => import('@/views/pdf-template-manager/pdf-manager.vue'),
        name: 'pdfManager',
        meta: {
          title: 'pdf模板设计',
          affix: false,
          href: '/infomation-template/pdf-manager',
          icon: 'model',
        },
      },
      {
        path: 'rich-text-manager',
        component: () => import('@/views/pdf-template-manager/rich-text-manager.vue'),
        name: 'richTextManager',
        meta: {
          title: '富文本模板设计',
          affix: false,
          href: '/infomation-template/rich-text-manager',
          icon: 'model',
        },
      },
    ],
  },
]
