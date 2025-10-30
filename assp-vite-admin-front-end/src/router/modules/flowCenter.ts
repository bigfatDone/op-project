import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/flowCenter',
  name: 'FlowCenter',
  component: Layout,
  redirect: '/flowCenter/task',
  meta: {
    title: '任务中心',
    icon: 'home-2-line',
    hidden: true,
  },
  children: [
    {
      path: 'task/:category?',
      name: 'FlowTask',
      component: () => import('/@/views/subApp/index.vue'),
      meta: {
        title: '待办任务',
      },
    },
    {
      path: 'applyDetail',
      name: 'ApplyDetail',
      component: () => import('/@/views/subApp/index.vue'),
      meta: {
        title: '营销补贴代办',
        icon: '',
        subAppRoute: {
          path: '/flowCenter/applyDetail/YXBT',
        },
      },
    },
  ],
} as VabRouteRecord
