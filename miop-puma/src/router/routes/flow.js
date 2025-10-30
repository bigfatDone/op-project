import Layout from '@/layout'
import View from '@/layout/subViews'
import {
  ModelManager,
  FlowDefine,
  FlowPermission,
  DraftList,
  FlowInstanceTask,
  Running,
  History,
  Start,
  Inst,
  ToReadTask,
  ToReadDetail,
  UnToReadTask,
  Todo,
  Finish,
  Unusual,
  FlowDefineSimpleEditor,
} from '@oppein/bpmn-component'
import TaskManager from '@/views/workflow/task-manager.vue'
import InstManager from '@/views/workflow/inst-manager.vue'
import StartFlow from '@/views/workflow/start-flow'
import TaskFlow from '@/views/workflow/task-flow'
import InstanceFlow from '@/views/workflow/instance-flow'
import FlowTime from '@/views/workflow/flow-time'
import ScriptManager from '@/views/workflow/script-manager'

export default [
  {
    path: '/flow/flowDefineEditor',
    name: 'flowDefineEditor',
    component: FlowDefineSimpleEditor,
    hidden: true,
    meta: {
      title: '流程定义编辑页面',
      affix: false,
    },
  },
  {
    path: '/work-flow/start-flow',
    name: 'flow',
    component: StartFlow,
    hidden: true,
    meta: {
      title: '流程申请',
      affix: false,
    },
  },
  {
    path: '/work-flow/task-flow/:taskId',
    name: 'flow',
    component: TaskFlow,
    hidden: true,
    meta: {
      title: '任务审核',
      affix: false,
    },
  },
  {
    path: '/work-flow/instance-flow',
    name: 'flow',
    component: InstanceFlow,
    hidden: true,
    meta: {
      title: '实例详情',
      affix: false,
    },
  },
  {
    path: '/work-flow',
    component: Layout,
    redirect: 'noRedirect',
    name: 'work-flow',
    meta: {
      title: '工作流',
      href: '/work-flow',
      // icon: 'tree',
      bookLink: [
        {
          name: '表单',
          href: 'https://library.oppein.com/f/f4637df219b94ef99198/',
        },
        {
          name: '工作流',
          href: 'https://library.oppein.com/f/f4637df219b94ef99198/',
        },
      ],
    },
    children: [
      {
        path: '/flow',
        name: 'flow',
        redirect: '/flow/model-manager',
        component: View,
        meta: {
          title: '流程管理',
          affix: false,
          href: '/flow',
          icon: 'tree',
        },
        children: [
          {
            path: 'model-manager',
            name: 'FlowModelManager',
            component: ModelManager,
            meta: {
              title: '流程模型',
              affix: false,
              href: '/flow/model-manager',
              icon: 'flowModel',
            },
          },
          {
            path: 'flowDefine',
            name: 'flowDefine',
            component: FlowDefine,
            meta: {
              title: '流程定义',
              affix: false,
              href: '/flow/flowDefine',
              icon: 'flowDefine',
            },
          },
          {
            path: 'flowPermission',
            name: 'flowPermission',
            component: FlowPermission,
            meta: {
              title: '流程授权',
              affix: false,
              href: '/flow/flowPermission',
              icon: 'flowPermission',
            },
          },
          {
            path: 'flowTime',
            name: 'flowTime',
            component: FlowTime,
            meta: {
              title: '节点用时',
              affix: false,
              href: '/flow/flowTime',
              icon: 'flowDraft',
            },
          },
          {
            path: 'scriptManager',
            name: 'scriptManager',
            component: ScriptManager,
            meta: {
              title: '脚本管理',
              affix: false,
              href: '/flow/scriptManager',
              icon: 'scriptManager',
            },
          },
        ],
      },
      {
        path: '/flowInstance',
        redirect: '/flowInstance/running',
        name: 'flowInstance',
        component: View,
        meta: {
          title: '流程实例管理',
          affix: false,
          href: '/flowInstance',
          icon: 'flowInstance',
        },
        children: [
          {
            path: 'draft',
            name: 'draft',
            component: DraftList,
            meta: {
              title: '流程草稿',
              affix: false,
              href: '/flowInstance/draft',
              icon: 'flowDraft',
            },
          },
          {
            path: 'running',
            name: 'running',
            component: Running,
            meta: {
              title: '运行中的流程',
              affix: false,
              href: '/flowInstance/running',
              icon: 'flowRun',
            },
          },
          {
            path: 'inst',
            name: 'inst',
            hidden: true,
            component: Inst,
            meta: {
              title: '流程实例',
              affix: false,
              href: '/flowInstance/Inst',
              icon: 'tree',
            },
          },
          {
            path: 'history',
            name: 'history',
            component: History,
            meta: {
              title: '历史流程',
              affix: false,
              href: '/flowInstance/history',
              icon: 'flowHistory',
            },
          },
          {
            path: 'start',
            name: 'start',
            component: Start,
            hidden: true,
            meta: {
              title: '发起流程',
              affix: false,
              href: '/flowInstance/start',
              icon: 'list',
            },
          },
          {
            path: 'task/:taskId',
            name: 'flowInstanceTask',
            component: FlowInstanceTask,
            hidden: true,
            meta: {
              title: '任务处理',
              affix: false,
              href: '/flowInstance/task/:taskId',
              icon: 'list',
            },
          },
          {
            path: 'inst-manager',
            name: 'flowInstanceManager',
            component: InstManager,
            meta: {
              title: '流程单管理',
              affix: false,
              href: '/flowInstance/inst-manager',
              icon: 'list',
            },
          },
        ],
      },
      {
        path: '/flowTask',
        name: 'flowTask',
        component: View,
        redirect: '/flowTask/todo',
        meta: {
          title: '任务管理',
          affix: false,
          href: '/flowTask',
          icon: 'flowTask',
        },
        children: [
          {
            path: 'todo',
            name: 'todo',
            component: Todo,
            meta: {
              title: '待办任务',
              affix: false,
              href: '/flowTask/todo',
              icon: 'flowTodo',
            },
          },
          {
            path: 'finish',
            name: 'finish',
            component: Finish,
            meta: {
              title: '已办任务',
              affix: false,
              href: '/flowTask/finish',
              icon: 'flowFinish',
            },
          },
          {
            path: 'unusual',
            name: 'unusual',
            component: Unusual,
            meta: {
              title: '异常任务',
              affix: false,
              href: '/flowTask/unusual',
              icon: 'flowUnusual',
            },
          },
          {
            path: 'unToReadTask',
            name: 'unToReadTask',
            component: UnToReadTask,
            meta: {
              title: '待阅列表',
              affix: false,
              href: '/flowTask/unToReadTask',
              icon: 'flowToRead',
            },
          },
          {
            path: 'toReadTask',
            name: 'toReadTask',
            component: ToReadTask,
            meta: {
              title: '已阅列表',
              affix: false,
              href: '/flowTask/toReadTask',
              icon: 'flowToReaded',
            },
          },
          {
            path: 'toReadDetail',
            name: 'toReadDetail',
            component: ToReadDetail,
            hidden: true,
            meta: {
              title: '已阅详情',
              affix: false,
              href: '/flowTask/toReadTask',
              icon: 'flowToReaded',
            },
          },
          {
            path: 'task-manager',
            name: 'taskInstanceManager',
            component: TaskManager,
            meta: {
              title: '任务单管理',
              affix: false,
              href: '/flowTask/task-manager',
              icon: 'list',
            },
          },
        ],
      },
    ],
  },
]
