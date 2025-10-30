import Layout from "@/layout/index";
// import {ToReadTask, ToReadDetail, UnToReadTask, Todo, Finish, Unusual} from '../../lib/op-bpmn-component.es';
import {
  ToReadTask, ToReadDetail, UnToReadTask, Todo, Finish, Unusual,
} from '../components';

export default {
  path: '/flowTask',
  name: 'layout',
  meta: {
    title: '任务管理',
  },
  component: Layout,
  redirect: '/flowTask/todo',
  children: [
    {
      path: '/flowTask/todo',
      name: 'todo',
      component: Todo,
      meta: {
        title: '待办任务',
        affix: false,
        icon: 'tree',
      },
    },
    {
      path: '/flowTask/finish',
      name: 'finish',
      component: Finish,
      meta: {
        title: '已办任务',
        affix: false,
        icon: 'list',
      },
    },
    {
      path: '/flowTask/unusual',
      name: 'unusual',
      component: Unusual,
      meta: {
        title: '异常任务',
        affix: false,
        icon: 'list',
      },
    },
    {
      path: '/flowTask/unToReadTask',
      name: 'unToReadTask',
      component: UnToReadTask,
      meta: {
        title: '待阅列表',
        affix: false,
        href: 'unToReadTask',
        icon: 'flowToRead',
      },
    },
    {
      path: '/flowTask/toReadTask',
      name: 'toReadTask',
      component: ToReadTask,
      meta: {
        title: '已阅列表',
        affix: false,
        href: 'toReadTask',
        icon: 'flowToReaded',
      },
    },
    {
      path: '/flowTask/toReadDetail',
      name: 'toReadDetail',
      component: ToReadDetail,
      hidden: true,
      meta: {
        title: '已阅详情',
        affix: false,
        href: 'toReadTask',
        icon: 'flowToReaded',
      },
    },
  ],
};
