import { FlowInstanceDetail } from '@oppein/op-flow-component';
import Layout from "@/layout/index";
import {
  DraftList,
  FlowInstanceTask,
  Running,
  History,
  Start,
  Inst,
} from '../components';

export default {
  path: '/flowInstance',
  redirect: '/flowInstance/running',
  name: 'flowInstance',
  component: Layout,
  meta: {
    title: '流程实例管理',
    affix: false,
    href: '/flowInstance/running',
    icon: 'flowInstance',
  },
  children: [
    {
      path: '/flowInstance/draft',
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
      path: '/flowInstance/running',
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
      path: '/flowInstance/inst',
      name: 'inst',
      hidden: true,
      component: FlowInstanceDetail,
      meta: {
        title: '流程实例',
        affix: false,
        href: '/flowInstance/Inst',
        icon: 'tree',
      },
    },
    {
      path: '/flowInstance/history',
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
      path: '/flowInstance/start',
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
      path: '/flowInstance/task/:taskId',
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
  ],
};
