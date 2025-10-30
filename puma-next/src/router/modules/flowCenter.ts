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
        title: '待办任务详情',
        subAppRoute: {
          path: '/flowCenter/task',
          name: 'FlowTask',
        }
      },
    },
  ],
} as VabRouteRecord
