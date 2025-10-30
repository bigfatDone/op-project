import Vue from "vue";
import Router from "vue-router";
import Home from "@/views/Home.vue";
import Work from "@/views/Work.vue";
import MailList from "@/views/MailList.vue";
import Personal from "@/views/Personal.vue";
import Subsidy from "@/routers/Subsidy";
import MarketSubsidy from "@/routers/MarketSubsidy";
import YiguiShopInfo from "@/routers/YiguiShopInfo";
import consumerService from "@/routers/consumerService";
import marketInformationFeedback from "@/routers/marketInformationFeedback";
import constructionPunch from "@/routers/constructionPunch";
import qualityFeedback from "./qualityFeedback";
import constructionSteward from "./constructionSteward";
import groupInvestment from "./groupInvestment";
import Form from "@/routers/Form";
import Flow from "@/routers/flow";
import appConfig from "@/routers/appConfig";
import eleSignature from "@/routers/eleSignature";
import proxyEntry from "@/routers/proxyEntry";
import marketMainInfo from "@/routers/marketMainInfo";
import loginGetUser from "./middleware/loginGetUser";
import setWindowTitle from "./middleware/setWindowTitle";
import wxSignature from "./middleware/wxSignature";
import { debounce } from "lodash";
import utils from "@/utils.js";
import { param } from "@/helper/url";
// import wx from "weixin-js-sdk";

Vue.use(Router);

var router = new Router({
  mode: "history",
  base: process.env.BASE_URL,
  routes: [
    {
      path: "/",
      redirect: {
        name: "home"
      }
    },
    {
      path: "/home",
      name: "home",
      component: Home,
      meta: {
        anonymous: true
      }
    },
    {
      path: "/login",
      name: "login",
      component: () => import("@/views/login.vue"),
      props: true
    },
    {
      path: "/work",
      name: "work",
      component: Work
      // children: [{
      //         path: "/",
      //         redirect: "myRequest"
      //     },
      //     {
      //         path: "myRequest",
      //         component: () =>
      //             import ("@/components/flow/MyRequest.vue"),
      //         props: true,
      //     },
      //     {
      //         path: "myMatters",
      //         component: () =>
      //             import ("@/components/flow/MyMatters.vue"),
      //         props: true,
      //     }, {
      //         path: "MyTurnOutList",
      //         component: () =>
      //             import ("@/components/flow/MyTurnOutList.vue"),
      //         props: true,
      //     },
      // ]
    },
    {
      path: "/mailList",
      name: "mailList",
      component: MailList
    },
    {
      path: "/personal",
      name: "personal",
      component: Personal
    },
    //   {
    //     path: "/myHome",
    //     name: "myHome",
    //     component: () =>
    //         import ("@/components/tabbar/MyHome.vue"),
    //     props: true
    // },
    // {
    //     path: "/work",
    //     name: "work",
    //     component: () =>
    //         import ("@/components/tabbar/Work.vue"),
    //     props: true
    // },
    // {
    //     path: "/mailList",
    //     name: "mailList",
    //     component: () =>
    //         import ("@/components/tabbar/MailList.vue"),
    //     props: true
    // },
    // {
    //     path: "/personal",
    //     name: "personal",
    //     component: () =>
    //         import ("@/components/tabbar/Personal.vue"),
    //     props: true
    // },
    {
      path: "/work/myRequest",
      name: "myRequest",
      component: () => import("@/components/flow/MyRequest.vue"),
      props: true
    },
    {
      path: "/selectDjScondition",
      name: "selectDjScondition",
      component: () => import("@/components/assp/SelectDjScondition.vue"),
      props: true,
      meta: {
        keepAlive: true
      }
    },
    {
      path: "/selectDjsType/:djsId",
      name: "selectDjsType",
      component: () => import("@/components/assp/SelectDjsType.vue"),
      props: true,
      meta: {
        keepAlive: true,
        toAppointRoute: "home"
      }
    },
    {
      path: "/selectDjList",
      name: "selectDjList",
      component: () => import("@/components/assp/SelectDjList.vue"),
      props: true,
      meta: {
        keepAlive: true,
        isBack: true
      }
    },
    {
      path: "/selectDjListNew",
      name: "selectDjListNew",
      component: () => import("@/components/assp/SelectDjListNew.vue"),
      props: true,
      meta: {
        keepAlive: true
      }
    },
    {
      path: "/selectDjsSelf",
      name: "selectDjsSelf",
      component: () => import("@/components/assp/SelectDjsSelf.vue"),
      props: true,
      meta: {
        keepAlive: true
      }
    },
    {
      path: "/djsAuthentication",
      name: "djsAuthentication",
      component: () => import("@/components/assp/djsAuthentication.vue"),
      props: true
    },
    {
      path: "/myDjRequestList",
      name: "myDjRequestList",
      component: () => import("@/components/assp/dj/MyDjRequestList.vue"),
      props: true
    },
    {
      path: "/myDjRecordList",
      name: "myDjRecordList",
      component: () => import("@/components/assp/dj/MyDjRecordList.vue"),
      props: true
    },
    {
      path: "/myDjsInfoEdit",
      name: "myDjsInfoEdit",
      component: () => import("@/components/assp/dj/MyDjsInfoEdit.vue"),
      props: true
    },
    {
      path: "/djsInfoGet/:routerObject",
      name: "djsInfoGet",
      component: () => import("@/components/assp/dj/MyDjsInfoGet.vue"),
      props: true
    },
    {
      path: "/pointGeneralGet/:id/:startDJStatus",
      name: "pointGeneralGet",
      component: () => import("@/components/assp/dj/DjsInfoGet.vue"),
      props: true
    },
    {
      path: "/DjRecordList",
      name: "DjRecordList",
      component: () => import("@/components/assp/dj/DjRecordList.vue"),
      props: true
    },
    {
      path: "/DjAddRate",
      name: "DjAddRate",
      component: () => import("@/components/assp/dj/DjAddRate.vue"),
      props: true
    },
    {
      path: "/createNewDj",
      name: "createNewDj",
      component: () => import("@/components/assp/dj/createNew/createNewDj.vue"),
      props: true,
      meta: {
        keepAlive: true
      }
    },
    {
      path: "/createNew/projectDetail",
      name: "createNewProjectDetail",
      component: () =>
        import("@/components/assp/dj/createNew/projectDetail.vue"),
      props: true
    },
    {
      path: "/createNew/djsList",
      name: "createNewDjsList",
      component: () => import("@/components/assp/dj/createNew/djsList.vue"),
      props: true
    },
    {
      path: "/yiguiDj",
      name: "yiguiDj",
      component: () => import("@/components/assp/dj/yigui/yiguiDj.vue"),
      props: true,
      meta: {
        keepAlive: true
      }
    },
    {
      path: "/chuguiDj",
      name: "chuguiDj",
      component: () => import("@/components/assp/dj/yigui/chuguiDj.vue"),
      props: true,
      meta: {
        keepAlive: true
      }
    },
    {
      path: "/dajiajuDj",
      name: "dajiajuDj",
      component: () => import("@/components/assp/dj/yigui/dajiajuDj.vue"),
      props: true,
      meta: {
        keepAlive: true
      }
    },
    {
      path: "/threeClassfySelect",
      name: "threeClassfySelect",
      component: () => import("@/components/assp/ThreeClassfySelect.vue"),
      props: true,
      meta: {
        keepAlive: true
      }
    },
    {
      path: "/yiguiDj/caseDetail",
      name: "yiguiDjCaseDetail",
      component: () => import("@/components/assp/dj/yigui/caseDetail.vue"),
      props: true
    },
    {
      path: "/yiguiDj/caseList",
      name: "yiguiDjCaseList",
      component: () => import("@/components/assp/dj/yigui/caseList.vue"),
      props: true,
      meta: {
        keepAlive: true
      }
    },
    {
      path: "/yiguiDj/toNeutralDjs",
      name: "yiguiDjToNeutralDjs",
      component: () => import("@/components/assp/dj/yigui/toNeutralDjs.vue"),
      props: true
    },
    {
      path: "/yiguiDj/yiguiDataPage",
      name: "yiguiDjDataPage",
      component: () => import("@/components/assp/dj/yigui/yiguiDataPage.vue"),
      props: true
    },
    {
      path: "/zzaoDj",
      name: "zzaoDj",
      component: () => import("@/components/assp/dj/zzao/zzaoDj.vue"),
      props: true
    },
    {
      path: "/zzaoDj/projectList",
      name: "zzaoDjProjectList",
      component: () => import("@/components/assp/dj/zzao/projectList.vue"),
      props: true,
      meta: {
        keepAlive: true
      }
    },
    {
      path: "/zzaoDj/projectDetail",
      name: "zzaoDjProjectDetail",
      component: () => import("@/components/assp/dj/zzao/projectDetail.vue"),
      props: true
    },
    {
      path: "/taskJump",
      name: "taskJump",
      component: () => import("@/components/assp/dj/TaskJump.vue"),
      props: true
    },
    {
      path: "/binding",
      name: "binding",
      component: () => import("@/components/common/binding.vue"),
      props: true
    },
    {
      path: "/bingingMarket",
      name: "bingingMarket",
      component: () => import("@/components/common/bingingMarket.vue"),
      props: true
    },
    {
      path: "/work/myMatters",
      name: "myMatters",
      component: () => import("@/components/flow/MyMatters.vue"),
      props: true
    },
    {
      path: "/work/myTurnOutList",
      name: "myTurnOutList",
      component: () => import("@/components/flow/MyTurnOutList.vue"),
      props: true
    },
    {
      path: "/work/startFlowList",
      name: "startFlowList",
      component: () => import("@/components/flow/StartFlowList.vue"),
      props: true
    },
    {
      path: "/work/myNotice",
      name: "myNotice",
      component: () => import("@/components/flow/MyNotice.vue"),
      props: true
    },
    {
      path: "/work/startFlow/:defId/:instId",
      name: "startFlow",
      component: () => import("@/components/flow/StartFlow.vue"),
      props: true
    },
    {
      path: "/work/agentStart/:defId/:leaderId",
      name: "startFlow",
      component: () => import("@/components/flow/StartFlow.vue"),
      props: true
    },
    {
      path: "/agentStart/:defId/:leaderId",
      name: "startFlowCloset",
      component: () => import("@/components/flow/StartFlowCloset.vue"),
      props: true
    },
    {
      path: "/formContent",
      name: "formContent",
      component: () => import("@/components/flow/FormContent.vue"),
      props: true
    },
    {
      path: "/previewForm/:formId",
      name: "previewForm",
      component: () => import("@/components/flow/PreviewForm.vue"),
      props: true,
      meta: {
        single: true
      }
    },
    /* 跳转任务详情 */
    {
      path: "/inst/:instId/:type",
      name: "inst",
      component: () => import("@/components/flow/task/Task.vue"),
      props: true
    },
    /* 待阅列表跳转 */
    {
      path: "/inst/:instId/:type/:readId",
      name: "instRead",
      component: () => import("@/components/flow/task/Task.vue"),
      props: true
    },
    /* 已阅列表跳转 */
    {
      path: "/inst/:instId/:type/:readType/:readDoneId",
      name: "instRead",
      component: () => import("@/components/flow/task/Task.vue"),
      props: true
    },
    /* 我传阅的列表跳转 */
    {
      path: "/myRead/:instId/:readId/:myReadType",
      name: "myRead",
      component: () => import("@/components/flow/task/Task.vue"),
      props: true
    },
    {
      path: "/inst/:instId",
      name: "defaultInst",
      component: () => import("@/components/flow/task/Task.vue"),
      props: true
    },
    {
      path: "/task/:taskId/:leaderId",
      name: "task",
      component: () => import("@/components/flow/task/Task.vue"),
      props: true
    },
    {
      path: "/taskCloset/:taskId/:leaderId",
      name: "taskCloset",
      component: () => import("@/components/flow/task/TaskCloset.vue"),
      props: true
    },
    {
      path: "/djsClockin/:instId/:taskId",
      name: "djsClockin",
      component: () => import("@/components/assp/dj/DjsClockin.vue"),
      props: true
    },
    /* 会议活动列表 */
    {
      path: "/closetEnrollList",
      name: "closetEnrollList",
      component: () => import("@/components/closetEnroll/ClosetEnrollList.vue"),
      props: true
    },
    /* 会议活动详情 */
    {
      path: "/closetEnrollDetail",
      name: "closetEnrollDetail",
      component: () =>
        import("@/components/closetEnroll/ClosetEnrollDetail.vue"),
      props: true
    },
    /* 确认与会列表 */
    {
      path: "/toConferenceList",
      name: "toConferenceList",
      component: () => import("@/components/closetEnroll/ToConferenceList.vue"),
      props: true
    },
    // /* 确认与会 */
    // {
    //   path: "/toConferencePage",
    //   name: "toConferencePage",
    //   component: () => import("@/components/closetEnroll/ToConferencePage.vue"),
    //   props: true
    // },
    /* 立即报名 */
    {
      path: "/toEnrollPage",
      name: "toEnrollPage",
      component: () => import("@/components/closetEnroll/ToEnrollPage.vue"),
      props: true
    },
    /* 申请新增人员 */
    {
      path: "/infoAddApply",
      name: "infoAddApply",
      component: () => import("@/components/closetEnroll/InfoAddApply.vue"),
      props: true
    },
    /* 缺席申请 */
    {
      path: "/infoAbsent",
      name: "infoAbsent",
      component: () => import("@/components/closetEnroll/InfoAbsent.vue"),
      props: true
    },
    /* 更换参会人 */
    {
      path: "/infoChange",
      name: "infoChange",
      component: () => import("@/components/closetEnroll/InfoChange.vue"),
      props: true
    },
    /* 更换参会人 */
    {
      path: "/infoTakePart",
      name: "infoTakePart",
      component: () => import("@/components/closetEnroll/InfoTakePart.vue"),
      props: true
    },
    /* 报名信息编辑 */
    {
      path: "/infoTakePartEdit",
      name: "infoTakePartEdit",
      component: () => import("@/components/closetEnroll/InfoTakePartEdit.vue"),
      props: true
    },
    /* 报名信息查看 */
    {
      path: "/infoTakePartCheck",
      name: "infoTakePartCheck",
      component: () =>
        import("@/components/closetEnroll/InfoTakePartCheck.vue"),
      props: true
    },
    //意大利外协设计机构简介文案
    {
      path: "/yidaliArticle",
      name: "yidaliArticle",
      component: () => import("@/components/assp/dj/yidalimiform/article.vue"),
      props: true
    },
    {
      // 申请查看客情数据明细流程跳转电子签页面
      path: "/customerData/toElecSignPage",
      name: "toElecSignPage",
      component: () => import("@/views/customerData/toElecSignPage.vue"),
      props: true
    },
    ...Subsidy,
    ...MarketSubsidy,
    ...Form,
    ...Flow,
    ...appConfig,
    ...YiguiShopInfo,
    ...consumerService,
    ...eleSignature,
    ...marketInformationFeedback,
    ...constructionPunch,
    ...qualityFeedback,
    ...constructionSteward,
    ...groupInvestment,
    ...proxyEntry,
    ...groupInvestment,
    ...marketMainInfo,
  ]
});
router.beforeEach(loginGetUser);
router.beforeEach(setWindowTitle);
router.afterEach(wxSignature);

const originPushFunc = router.push;
const originReplaceFunc = router.replace;
const navigateTo = debounce(wx.miniProgram.navigateTo, 300, {
  leading: true,
  trailing: false
});
router.push = (location, onComplete, onAbort) => {
  const _routes = router.matcher.match(location);
  // meta有mp :true的，才触发跳新的webview
  const mp = router.history.current.meta.mp;
  if (utils.getWin().isWechat && mp) {
    const _path = `${window.location.origin}${_routes.path}?${param(
      _routes.query
    )}`;
    navigateTo({
      url: `/pages/common/h5?page=${encodeURIComponent(_path)}`
    });
  } else {
    return originPushFunc.apply(router, [location, onComplete, onAbort]);
  }
};

router.replace = (location, onComplete, onAbort) => {
  const mp = router.history.current.meta.mp;
  if (utils.getWin().isWechat && mp) {
    const _routes = router.matcher.match(location);
    const _path = `${window.location.origin}${_routes.path}?${param(
      _routes.query
    )}`;
    wx.miniProgram.redirectTo({
      url: `/pages/common/h5?page=${encodeURIComponent(_path)}`
    });
  } else {
    return originReplaceFunc.apply(router, [location, onComplete, onAbort]);
  }
};
export default router;
