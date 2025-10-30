import { Request, __request } from '@/helper/request';
import EditFlowDefineDialog from './flow/EditFlowDefineDialog';
import EditFlowDefine from './flow/EditFlowDefine';
import EditBpmDialog from './flow/EditBpmDialog';
import Show from '../helper/show';
import OpAsideTree from './common/OpAsideTree';
import OpTree from './common/OpTree';
import OpSelector from './common/Selector.vue';
import ListWrap from './listWrap';
import OpTreeListDialog from './dialog/OpTreeListDialog';
import UCSelectorOrgTree from './dialog/UCSelectorOrgTree';
import OpFlowSelector from './flow/OpFlowSelector';
import FlowPermission from './flow/permission/flow-permission';
import { OpUserSelector, OpPositionSelector, OpOrgDialogSelector, OpRoleSelector, RequestServer, OpTable, OpColumn } from '@oppein/oppein-component';
import '@oppein/oppein-component/dist/oppein-component.css';

import {
  HtUtils,
  getToken,
  removeCacheToken,
  cacheToken,
  dateFormat,
  getCookie,
  setCookie,
  delCookie,
  $env,
} from '../helper';

export * from './pages';

const components = [
  EditFlowDefineDialog,
  EditFlowDefine,
  EditBpmDialog,
  OpAsideTree,
  OpTree,
  OpSelector,
  ListWrap,
  OpTreeListDialog,
  UCSelectorOrgTree,
  OpFlowSelector,
  FlowPermission,
  // Layout
];

const BpmnComponents = [
  OpUserSelector,
  OpRoleSelector,
  OpOrgDialogSelector,
  OpPositionSelector,
  OpTable,
  OpColumn
]

const install = function (Vue, option) {
  // 组件
  components.forEach((component) => {
    Vue.component(component.name, component);
  });

  const { baseUrlInst, initAppCode } = RequestServer;
  baseUrlInst.init(option.env);
  initAppCode(option.subAppCode);


  BpmnComponents.map(_c => {
    Vue.use(_c, {
      appCode: option.appCode,
      subAppCode: option.subAppCode,
      prefix: 'Bpmn',
    });
  })


  // 请求工具
  Vue.prototype.$request = () => new Request(
    option.baseURL,
    option.token,
    option.appCode,
    option.subAppCode,
    option.interceptorRequestConfig,
    option.interceptorResponseConfig,
  );
  // 弹窗、loading
  Show.install(Vue);
  Vue.prototype.bpmn_AppCode = option.appCode || ''
};

if (typeof window !== 'undefined' && window.Vue) {
  install(window.Vue);
}

export default {
  version: '0.0.1',
  install,
  ...components,
};

export {
  __request,
  HtUtils,
  getToken,
  removeCacheToken,
  cacheToken,
  dateFormat,
  getCookie,
  setCookie,
  delCookie,
  FlowPermission,
  $env,
};
