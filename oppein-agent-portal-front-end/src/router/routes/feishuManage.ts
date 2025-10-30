export default [
  {
    path: '/feishu-share',
    name: 'FeishuShare',
    component: () => import('@/views/user/feishuShare.vue'),
    meta: {
      noAuth: true,
    },
  },
]
