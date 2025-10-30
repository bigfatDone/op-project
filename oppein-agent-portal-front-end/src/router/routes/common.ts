export default [
  {
    path: '/redirectLogin',
    redirect: '/redirect-login',
  },
  {
    path: '/redirect-login',
    name: 'RedirectLogin',
    component: () => import('@/views/common/redirectLogin.vue'),
    meta: {},
  },
  {
    path: '/feishu-redirect',
    name: 'FeishuRedirect',
    component: () => import('@/views/common/feishuRedirect.vue'),
    meta: {
      onAuth: true,
    },
  },
]
