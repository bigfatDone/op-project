export default [
  {
    path: '/',
    name: 'Home',
    redirect: '/home',
  },
  {
    path: '/home',
    name: 'home',
    component: () => import('@/views/home.vue'),
    meta: {},
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/login.vue'),
    meta: {
      onAuth: true,
    },
  },
  {
    path: '/userInfo',
    name: 'userInfo',
    component: () => import('@/views/user/myInfo.vue'),
    meta: {},
  },
  {
    path: '/message',
    name: 'message',
    component: () => import('@/views/message.vue'),
    meta: {},
  },
  {
    path: '/toDoList',
    name: 'toDoList',
    component: () => import('@/views/message/toDoList.vue'),
    meta: {},
  },
  {
    path: '/msgList',
    name: 'msgList',
    component: () => import('@/views/message/msgList.vue'),
    meta: {},
  },
  {
    path: '/msgDetail',
    name: 'msgDetail',
    component: () => import('@/views/message/msgDetail.vue'),
    meta: {},
  },
  {
    path: '/activity',
    name: 'activity',
    component: () => import('@/views/activity.vue'),
    meta: {},
  },
  {
    path: '/iframePage',
    name: 'iframePage',
    component: () => import('@/views/iframePage.vue'),
    meta: {},
  },
  {
    path: '/studyCenter',
    name: 'studyCenter',
    component: () => import('@/views/home/studyCenter.vue'),
    meta: {},
  },
  {
    path: '/applyFeishuNav',
    name: 'applyFeishuNav',
    component: () => import('@/views/home/applyFeishuNav.vue'),
    meta: {},
  },
  {
    path: '/userAccount',
    name: 'userAccount',
    component: () => import('@/views/user/myAccount.vue'),
    meta: {},
  },
  {
    path: '/switchAccount',
    name: 'switchAccount',
    component: () => import('@/views/user/switchAccount.vue'),
    meta: {},
  },
  {
    path: '/applyFeishuAccount',
    name: 'applyFeishuAccount',
    component: () => import('@/views/user/applyFeishuAccount.vue'),
    meta: {},
  },
]
