import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/msgCenter',
  name: 'MsgCenter',
  component: Layout,
  meta: {
    title: '消息中心',
    icon: 'home-2-line',
  },
  children: [
    {
      path: 'msgcenterMessageTemplateList',
      name: 'MsgcenterMessageTemplateList',
      component: () => import('/@/views/msgCenter/msgTemplate/List.vue'),
      meta: {
        title: '消息模板列表',
      },
    },
    {
      path: 'msgcenterMessageList',
      name: 'MsgcenterMessageList',
      component: () => import('/@/views/msgCenter/message/List.vue'),
      meta: {
        title: '消息管理',
      },
    },
    {
      path: 'msgcenterNoticeList',
      name: 'MsgcenterNoticeList',
      component: () => import('/@/views/msgCenter/notice/List.vue'),
      meta: {
        title: '通知管理',
      },
    },
    {
      path: 'list',
      name: 'MsgCenterAppList',
      component: () => import('/@/views/msgCenter/clientRegister/List.vue'),
      meta: {
        title: '在线客户端',
      },
    },
    {
      path: 'msgcenterSmsNoticeList',
      name: 'MsgcenterSmsNoticeList',
      component: () => import('/@/views/msgCenter/msgNotice/List.vue'),
      meta: {
        title: '短信通知管理',
      },
    },
  ],
} as VabRouteRecord
