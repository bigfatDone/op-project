import Vue from "vue";
import Vuex from "vuex";
import login from "@/store/login.js";
import menu from "@/store/menu.js";
import storeProcess from "@/store/storeProcess.js";
import user from "@/store/user.js";
import oftenFlow from "@/store/oftenFlow.js";
import mail from "@/store/mail.js";
import approvalItem from "@/store/approvalItemList.js";
import agent from "@/store/agentList.js";
import deputy from "@/store/bpmDeputy.js";
import form from "@/store/formStore.js";
import relatedProcess from "@/store/relatedProcess.js";
import dialog from "@/store/dialogStore.js";
import index from "@/store/index.js";
import ucenterDic from "@/store/ucenterDic.js";
import shopFlow from "@/store/shopFlow.js";
import meetingManage from "@/store/meetingManage.js";
import shortMessageManage from "@/store/shortMessageManage.js";
import subsidyMarketing from "@/store/subsidyMarketing.js";
import regulation from "@/store/regulation.js";
import showroom from "@/store/showroom";
import yiguiShopSample from "@/store/yiguiShopSample";
import dj from "@/store/dj";
import ssms from "@/store/ssms";
import electronicSignature from "@/store/electronicSignature";
import dashboardStore from "@/store/dashboardStore";

Vue.use(Vuex);

const debug = process.env.NODE_ENV !== "production";

export default new Vuex.Store({
  modules: {
    login,
    menu,
    storeProcess,
    user,
    oftenFlow,
    mail,
    approvalItem,
    agent,
    deputy,
    form,
    relatedProcess,
    dialog,
    index,
    ucenterDic,
    shopFlow,
    meetingManage,
    shortMessageManage,
    regulation,
    subsidyMarketing,
    showroom,
    dj,
    ssms,
    electronicSignature,
    yiguiShopSample,
    dashboardStore
  },
  strict: debug
});
