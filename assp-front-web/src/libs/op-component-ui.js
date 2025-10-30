import Vue from "vue";
import {
  RequestServer,
  OpIcons,
  OpTable,
  OpColumn,
  OpFileUpload,
  OpIntervalsSelect,
  OpUserSelector,
  OpPositionSelector,
  OpOrgSelector,
  OpRoleSelector,
  OpClassifySelect,
  OpRegionSelect,
  OpOrgRightSelect,
  OpTableHeaderConfig,
  OpIframeDialog,
  OpOrgDialogSelector,
  OpMarketSelect,
  OpOuterLogin
} from "@oppein/oppein-component";
import "@oppein/oppein-component/dist/oppein-component.css";
const { baseUrlInst, initAppCode } = RequestServer;
initAppCode("ASSPPC001");
window.$OP_COMPONENT_MODE = "pc";
baseUrlInst.init(process.env.VUE_APP_ENV);
Vue.use(OpIcons);
Vue.use(OpTable);
Vue.use(OpColumn);
Vue.use(OpFileUpload);
Vue.use(OpIntervalsSelect);
Vue.use(OpUserSelector);
Vue.use(OpPositionSelector);
Vue.use(OpOrgSelector);
Vue.use(OpRoleSelector);
Vue.use(OpClassifySelect);
Vue.use(OpRegionSelect);
Vue.use(OpOrgRightSelect);
Vue.use(OpTableHeaderConfig);
Vue.use(OpOrgDialogSelector);
Vue.use(OpIframeDialog);
Vue.use(OpMarketSelect);
Vue.use(OpOuterLogin);