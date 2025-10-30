import Vue from 'vue';
import App from './App.vue';
import ElementUI from 'element-ui';
// import 'element-ui/lib/theme-chalk/index.scss';
import i18n from '@/locale/index.js';
import '@/theme/index.scss';
import opUpload from './plugins/op-upload';
import store from './store';
import { $env } from "@/helper";
import './plugins/op-ui/index'

// import OpBpmnComponent, {dateFormat, getToken} from '../lib/op-bpmn-component.umd';
// import '../lib/op-bpmn-component.css';
import OpBpmnComponent, { getToken, dateFormat } from './components';

// ------------------------------------------------------------------------------------------
import OpOnlineForm, { addFormValidateJs } from '@oppein/op-web-form';
import '@oppein/op-web-form/lib/op-web-form.css';

import opFlowComponent from '@oppein/op-flow-component/lib/op-flow-component.umd.js';
import router from './router';
import '@oppein/op-flow-component/lib/op-flow-component.css';

// directive
import tableAdaptive from './directive/el-table';
import DragDialog from './directive/el-drag-dialog';

Vue.use(ElementUI, { size: 'mini' });

Vue.use(opUpload)
Vue.filter('dateFormat', dateFormat);

Vue.use(OpBpmnComponent, {
  baseURL: $env.gatewayUrl,
  token: getToken(),
  appCode: $env.AppCode,
  subAppCode: $env.SubAppCode,
  env: $env.envType,
  interceptorRequestConfig: (config) => config,
  interceptorResponseConfig: (response) => {
    if (response.status === 200 && response.data.code === '110001') {
      // window.location.href = $env.loginParams
    }
    return response;
  },
});
Vue.use(OpOnlineForm, { store, subAppCode: 'TESTH5001', env: $env.envType });
Vue.use(opFlowComponent, { env: $env.envType });

Vue.config.productionTip = false;

Vue.use(tableAdaptive);
Vue.use(DragDialog);

const app = new Vue({
  store,
  router,
  i18n,
  render: (h) => h(App),
}).$mount('#app');

addFormValidateJs(app);
export default app;
