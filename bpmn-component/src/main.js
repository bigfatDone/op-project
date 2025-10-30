import Vue from 'vue';
import App from './App.vue';
import request from '@/helper/request';
import Show from '@/helper/show';
// import '@oppein/bpmn-component/dist/op-bpmn-component.css'
import ElementUI from 'element-ui';
import 'element-ui/lib/theme-chalk/index.css';
import tableAdaptive from '@/directive/el-table';
import DragDialog from '@/directive/el-drag-dialog';
import t from '@oppein/bpmn-component'
Vue.use(ElementUI);
Vue.config.productionTip = false;

Vue.use(request);
Vue.use(Show);
Vue.use(t);
// directive
Vue.use(tableAdaptive);
Vue.use(DragDialog);

const app = new Vue({
  render: h => h(App)
}).$mount('#app');

export default app;
