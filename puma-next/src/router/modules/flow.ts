import Layout from '/@vab/layouts/index.vue'

export default {
  path: '/flow',
  name: 'Flow',
  component: Layout,
  meta: {
    title: '工作流',
    icon: 'home-2-line',
  },
  children: [
    {
      path: 'model',
      name: 'Model',
      redirect: '/flow/model/model-manager',
      meta: {
        title: '流程管理',
        icon: '',
      },
      children: [
        {
          path: 'model-manager',
          name: 'ModelManager',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '流程模型',
            icon: '',
            subAppRoute: {
              path: '/flow/model-manager',
            }
          },
        },
        {
          path: 'flowDefine',
          name: 'FlowDefine',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '流程定义',
            icon: '',
            subAppRoute: {
              path: '/flow/flowDefine',
            }
          },
        },
        {
          path: 'flowPermission',
          name: 'FlowPermission',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '流程授权',
            icon: '',
            subAppRoute: {
              path: '/flow/flowPermission',
            }
          },
        },
        {
          path: 'flowTime',
          name: 'FlowTime',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '节点用时',
            icon: '',
            subAppRoute: {
              path: '/flow/flowTime',
            }
          },
        },
        {
          path: 'scriptManager',
          name: 'ScriptManager',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '脚本管理',
            icon: '',
            subAppRoute: {
              path: '/flow/scriptManager',
            }
          },
        }
      ]
    },
    {
      path: 'flowInstance',
      name: 'FlowInstance',
      redirect: '/flow/flowInstance/flowInstanceDraft',
      meta: {
        title: '流程实例管理',
        icon: '',
      },
      children: [
        {
          path: 'flowInstanceDraft',
          name: 'flowInstanceDraft',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '流程草稿',
            icon: '',
            subAppRoute: {
              path: '/flowInstance/draft',
            }
          },
        },
        {
          path: 'flowInstanceRunning',
          name: 'FlowInstanceRunning',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '运行中的流程',
            icon: '',
            subAppRoute: {
              path: '/flowInstance/running',
            }
          },
        },
        {
          path: 'flowInstanceHistory',
          name: 'FlowInstanceHistory',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '历史流程',
            icon: '',
            subAppRoute: {
              path: '/flowInstance/history',
            }
          },
        },
        {
          path: 'flowInstanceInstManager',
          name: 'FlowInstanceInstManager',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '流程单管理',
            icon: '',
            subAppRoute: {
              path: '/flowInstance/inst-manager',
            }
          },
        }
      ]
    },
    {
      path: 'flowTask',
      name: 'FlowTask',
      redirect: '/flow/flowTask/flowTaskTodo',
      meta: {
        title: '任务管理',
        icon: '',
      },
      children: [
        {
          path: 'flowTaskTodo',
          name: 'FlowTaskTodo',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '待办任务',
            icon: '',
            subAppRoute: {
              path: '/flowTask/todo',
            }
          },
        },
        {
          path: 'flowTaskFinish',
          name: 'FlowTaskFinish',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '已办任务',
            icon: '',
            subAppRoute: {
              path: '/flowTask/finish',
            }
          },
        },
        {
          path: 'flowTaskUnusual',
          name: 'FlowTaskUnusual',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '异常任务',
            icon: '',
            subAppRoute: {
              path: '/flowTask/unusual',
            }
          },
        },
        {
          path: 'unToReadTask',
          name: 'UnToReadTask',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '待阅列表',
            icon: '',
            subAppRoute: {
              path: '/flowTask/unToReadTask',
            }
          },
        },
        {
          path: 'toReadTask',
          name: 'ToReadTask',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '已阅列表',
            icon: '',
            subAppRoute: {
              path: '/flowTask/toReadTask',
            }
          },
        },
        {
          path: 'flowTaskManager',
          name: 'FlowTaskManager',
          component: () => import('/@/views/subApp/index.vue'),
          meta: {
            title: '任务单管理',
            icon: '',
            subAppRoute: {
              path: '/flowTask/task-manager',
            }
          },
        },
      ]
    },
  ],
} as VabRouteRecord
