import assp from "./assp";
import taskCenter from "./task-center";
import dj from "./dj";
import regulation from "./regulation";
import crm from "./crm";
import chugui from "./chugui";
import conferenceManagement from "./conference-management";
import subsidy from "./subsidy";
import shortTemplate from "./shortTemplate";
import showroom from "./showroom";
import yiguiShopSample from "./yiguiShopSample";
import flowCenter from "./flowCenter/index";
import form from "./form/index";
import buildShop from "./buildShop/index";
import consumerSalesService from "./consumerSalesService/index";
import infoFeedbackManage from "./infoFeedbackManage";
import electronicSignature from "./electronicSignature";
import qualityFeedback from "./qualityFeedback";
import electronicBook from "./electronicBook";
import externalInstaller from "./externalInstaller";
import NotFound from "@/views/NotFound.vue";
import groupInvestment from "./groupInvestment";
import customerData from "./customerData";
import feiShuSeatManagement from "./feiShuSeatManagement";
import common from "./common";
import asspDic from "./asspDic";
import marketMainInfo from "./marketMainInfo";

const constantRoute = [
  {
    path: "/403",
    component: () => import("@/views/errorPage/403")
  },
  {
    path: "*",
    component: NotFound,
    meta: {
      single: true
    }
  }
];

const routerArr = [
  // ...apptest,
  ...assp,
  ...taskCenter,
  ...flowCenter,
  ...dj,
  ...regulation,
  ...crm,
  ...chugui,
  ...conferenceManagement,
  ...subsidy,
  ...shortTemplate,
  ...showroom,
  ...form,
  ...yiguiShopSample,
  ...buildShop,
  ...consumerSalesService,
  ...electronicSignature,
  ...infoFeedbackManage,
  ...qualityFeedback,
  ...electronicBook,
  ...externalInstaller,
  ...constantRoute,
  ...groupInvestment,
  ...customerData,
  ...feiShuSeatManagement,
  ...common,
  ...asspDic,
  ...marketMainInfo
];
export default routerArr;
