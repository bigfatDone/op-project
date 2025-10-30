import flowRoute from './flowRoute';
import flowInstanceRoute from './flowInstanceRoute';
import flowTaskRoute from './flowTaskRoute';
import clientRoute from './clientRoutes'
import FlowDefineSimpleEditor from "@/components/pages/flow/flow-define-simple-editor.vue";

export default [
  ...clientRoute,
  {
    path: '/flow',
    redirect: '/flow/model-manager',
    hidden: true,
    meta: {
      title: "流程模型"
    }
  },
  flowRoute,
  flowInstanceRoute,
  flowTaskRoute,
  {
    path: '/flow/flowDefineEditor',
    name: 'flowDefineEditor',
    component: FlowDefineSimpleEditor,
    hidden: true,
    meta: {
      title: '流程定义编辑页面',
      affix: false,
      href: '/flow/flowDefineEditor',
      icon: 'flowDefineEditor',
    },
  },
];
