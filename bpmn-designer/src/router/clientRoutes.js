import FlowDefineList from "@/views/defines/flow-define-list";
import StartFlow from "@/views/defines/start-flow";
import FlowInstanceList from "@/views/instances/flow-instance-list";
import instListManager from "@/views/instances/flow-instance-manager-list";
import taskListManager from "@/views/instances/flow-task-manager-list";
import FlowInstanceDetail from "@/views/instances/flow-instance-detail";
import ClientLayout from "@/layout/ClientLayout";
import TodoTaskList from "@/views/todo/todo-task-list";
import FinishTaskList from "@/views/todo/finish-task-list";
import FlowTaskDetail from "@/views/todo/flow-task-detail";
import UnToreadTaskList from "@/views/toread/un-toread-task-list";
import ToreadTaskList from "@/views/toread/toread-task-list";
import MyToreadTaskList from "@/views/toread/my-toread-task-list";
import ToreadTaskDetail from "@/views/toread/toread-task-detail";
import FormPage from "@/views/form/form";
import TestPage from "@/views/form/TestPage";

export default [
  {
    path: "/client",
    name: "client",
    hidden: true,
    meta: {
      title: "流程管理",
      isClient: true,
    },
    component: ClientLayout,
    redirect: "/client/todoTaskList",
    children: [
      {
        path: "/client/todoTaskList",
        name: "todoTaskList",
        component: TodoTaskList,
        hidden: true,
        meta: {
          title: "待办任务",
          affix: false,
          isClient: true,
        },
      },
      {
        path: "/client/finishedTaskList",
        name: "finishedTaskList",
        component: FinishTaskList,
        hidden: true,
        meta: {
          title: "已办任务",
          affix: false,
          isClient: true,
        },
      },
      {
        path: "/client/unToreadTaskList",
        name: "unToreadTaskList",
        component: UnToreadTaskList,
        hidden: true,
        meta: {
          title: "待阅任务",
          affix: false,
          isClient: true,
        },
      },
      {
        path: "/client/toreadTaskList",
        name: "toreadTaskList",
        component: ToreadTaskList,
        hidden: true,
        meta: {
          title: "已阅任务",
          affix: false,
          isClient: true,
        },
      },
      {
        path: "/client/myToreadTaskList",
        name: "myToreadTaskList",
        component: MyToreadTaskList,
        hidden: true,
        meta: {
          title: "我传阅的",
          affix: false,
          isClient: true,
        },
      },
      {
        path: "/client/flowDefineList",
        name: "flowDefineList",
        component: FlowDefineList,
        hidden: true,
        meta: {
          title: "流程定义",
          affix: false,
          isClient: true,
        },
      },
      {
        path: "/client/flowInstanceList",
        name: "flowInstanceList",
        component: FlowInstanceList,
        hidden: true,
        meta: {
          title: "流程列表",
          affix: false,
          isClient: true,
        },
      },
      {
        path: "/client/instListManager",
        name: "instListManager",
        component: instListManager,
        hidden: true,
        meta: {
          title: "流程单管理",
          affix: false,
          isClient: true,
        },
      },
      {
        path: "/client/taskListManager",
        name: "taskListManager",
        component: taskListManager,
        hidden: true,
        meta: {
          title: "任务单管理",
          affix: false,
          isClient: true,
        },
      },
    ],
  },
  {
    path: "/client/toreadTaskDetail",
    name: "toreadTaskDetail",
    component: ToreadTaskDetail,
    hidden: true,
    meta: {
      title: "传阅详情",
      affix: false,
      isClient: true,
      isHidden: true,
    },
  },
  {
    path: "/workflow/startFlow",
    name: "startFlow",
    component: StartFlow,
    hidden: true,
    meta: {
      title: "流程申请",
      affix: false,
      isClient: true,
    },
  },
  {
    path: "/workflow/flowTaskDetail",
    name: "flowTaskDetail",
    component: FlowTaskDetail,
    hidden: true,
    meta: {
      title: "任务详情",
      affix: false,
      isClient: true,
    },
  },
  {
    path: "/workflow/flowInstanceDetail",
    name: "flowInstanceDetail",
    component: FlowInstanceDetail,
    hidden: true,
    meta: {
      title: "实例详情",
      affix: false,
      isClient: true,
    },
  },
  {
    path: "/client/form",
    name: "clientForm",
    component: FormPage,
    hidden: true,
    meta: {
      title: "FormPage",
      affix: false,
      isClient: true,
    },
  },
  {
    path: "/client/test",
    name: "test",
    component: TestPage,
    hidden: true,
    meta: {
      title: "TestPage",
      affix: false,
      isClient: true,
    },
  },
];
