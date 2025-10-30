import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/demo',
  name: 'Demo',
  component: Layout,
  redirect: '/demo/todo',
  meta: {
    title: 'demo任务中心',
    icon: 'home-2-line',
  },
  children: [
    {
      path: 'todo',
      name: 'Todo',
      component: () => import('/@/views/demo/todo/index.vue'),
      meta: {
        title: 'demo待办任务',
        icon: '',
      },
    }
  ],
} as VabRouteRecord
