import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/taskCenter',
  name: 'TaskCenter',
  component: Layout,
  redirect: '/taskCenter/todo',
  meta: {
    title: '任务中心',
    icon: 'home-2-line',
  },
  children: [
    {
      path: 'todo',
      name: 'Todo',
      component: () => import('/@/views/taskCenter/todo/index.vue'),
      meta: {
        title: '待办任务',
        icon: '',
      },
    },
    {
      path: 'completedTasks',
      name: 'CompletedTasks',
      component: () => import('/@/views/taskCenter/completed/index.vue'),
      meta: {
        title: '已办任务',
        icon: '',
      },
    },
    {
      path: 'tasksToBeRead',
      name: 'TasksToBeRead',
      component: () => import('/@/views/taskCenter/toBeRead/index.vue'),
      meta: {
        title: '待阅任务',
        icon: '',
      },
    },
    {
      path: 'tasksHaveBeenRead',
      name: 'TasksHaveBeenRead',
      component: () => import('/@/views/taskCenter/haveBeenRead/index.vue'),
      meta: {
        title: '已阅任务',
        icon: '',
      },
    },
    {
      path: 'myApplyTasks',
      name: 'MyApplyTasks',
      component: () => import('/@/views/taskCenter/myApply/index.vue'),
      meta: {
        title: '我申请的',
        icon: '',
      },
    },
    {
      path: 'myApplyDrafts',
      name: 'MyApplyDrafts',
      component: () => import('/@/views/taskCenter/myDraft/index.vue'),
      meta: {
        title: '我的草稿',
        icon: '',
      },
    },
    {
      path: 'myApplyReviews',
      name: 'MyApplyReviews',
      component: () => import('/@/views/taskCenter/myReview/index.vue'),
      meta: {
        title: '我传阅的',
        icon: '',
      },
    },
    {
      path: 'myTransferTasks',
      name: 'MyTransferTasks',
      component: () => import('/@/views/taskCenter/myTransfer/index.vue'),
      meta: {
        title: '我的转办',
        icon: '',
      },
    },
  ],
} as VabRouteRecord
