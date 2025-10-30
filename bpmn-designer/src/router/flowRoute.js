
import { ModelManager, FlowDefine, FlowPermission } from '../components';
import Layout from "@/layout/index";

export default {
  path: '/flow',
  name: 'flow',
  component: Layout,
  meta: {
    title: '流程管理',
    affix: false,
    icon: 'tree',
  },
  children: [
    {
      path: '/flow/model-manager',
      name: 'FlowModelManager',
      component: ModelManager,
      meta: {
        title: '流程模型',
        affix: false,
        icon: 'flowModel',
      },
    },
    {
      path: '/flow/flowDefine',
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
      path: '/flow/flowPermission',
      name: 'flowPermission',
      component: FlowPermission,
      meta: {
        title: '流程授权',
        affix: false,
        href: '/flow/flowPermission',
        icon: 'flowPermission',
      },
    },
  ],
};
