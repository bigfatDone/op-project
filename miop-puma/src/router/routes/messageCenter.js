import Layout from '@/layout'
export default [
  {
    path: '/message-center',
    component: Layout,
    redirect: '/message-center/message-list',
    name: 'messageCenter',
    alwaysShow: true,
    meta: {
      title: '消息',
      href: '/message-center',
      // icon: 'message',
    },
    children: [
      {
        path: 'message-template',
        component: () => import('@/views/message-center/message-template.vue'),
        name: 'messageTemplate',
        meta: {
          title: '消息模板管理',
          affix: false,
          href: '/message-center/message-template',
          icon: 'template',
        },
      },
      {
        path: 'message-list',
        component: () => import('@/views/message-center/message-list.vue'),
        name: 'messageList',
        meta: {
          title: '消息管理',
          affix: false,
          href: '/message-center/message-list',
          icon: 'list',
        },
      },
      {
        path: 'notice-manage',
        component: () => import('@/views/message-center/notice-manage.vue'),
        name: 'noticeManage',
        meta: {
          title: '通知管理',
          affix: false,
          href: '/message-center/notice-manage',
          icon: 'notice',
        },
      },
      {
        path: 'online-client',
        component: () => import('@/views/message-center/online-client.vue'),
        name: 'onlineClient',
        meta: {
          title: '在线客户端',
          affix: false,
          href: '/message-center/online-client',
          icon: 'client',
        },
      },
      {
        path: 'sms-notice-manage',
        component: () => import('@/views/message-center/sms-notice-manage.vue'),
        name: 'smsNoticeManage',
        meta: {
          title: '短信通知管理',
          affix: false,
          href: '/message-center/sms-notice-manage',
          icon: 'message',
        },
      },
    ],
  },
]
