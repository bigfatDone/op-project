import Vue from "vue";
import Router from "vue-router";
import store from "@/store";
const HtTabsComponent = () => import("@/components/common/HtTabsComponent.vue");
const TemplateComponent = () =>
  import("@/components/common/TemplateComponent.vue");
import emptyTemplate from "@/views/common/emptyTemplate.vue";

Vue.use(Router);

var router = new Router({
  base: process.env.BASE_URL,
  mode: "history",
  routes: [
    {
      path: "/",
      redirect: {
        name: "home"
      }
    },
    {
      path: "/href/template/:alias",
      name: "href",
      component: () => import("@/components/common/HtTabsComponentHref.vue")
    },
    {
      path: "/home",
      name: "home",
      component: () => import("@/views/common/Home.vue"),
      meta: {
        isHome: true,
        anonymous: true
      }
    },
    {
      path: "/form",
      name: "form",
      component: HtTabsComponent,
      meta: {
        stage: ["2", "3", "99"]
      }
    },
    {
      path: "/stageForm",
      name: "stageForm",
      component: HtTabsComponent,
      meta: {
        stage: "1"
      }
    },
    {
      path: "/appConfig",
      name: "appConfig",
      component: () => import("@/components/form/appConfig/appConfig.vue"),
      meta: {
        stage: "1"
      }
    },
    {
      path: "/report",
      name: "report",
      component: HtTabsComponent
    },
    {
      path: "/meta",
      name: "meta",
      component: HtTabsComponent
    },
    {
      path: "/i18n",
      name: "i18n",
      component: HtTabsComponent,
      meta: {
        isReloadPage: true
      }
    },
    {
      path: "/reportLine",
      name: "reportLine",
      component: HtTabsComponent
    },
    {
      path: "/roleManager",
      name: "roleManager",
      component: HtTabsComponent
    },
    {
      path: "/menuManagerRouter",
      name: "menuManagerRouter",
      component: HtTabsComponent
    },
    {
      path: "/ucManager",
      name: "ucManager",
      component: HtTabsComponent,
      meta: {
        isReloadPage: true
      }
    },
    {
      path: "/instance",
      name: "instance",
      component: HtTabsComponent
    },
    {
      path: "/customDialogList",
      name: "customDialogList",
      component: HtTabsComponent
    },
    {
      path: "/customQueryList",
      name: "customQueryList",
      component: HtTabsComponent
    },
    {
      path: "/fileList",
      name: "fileList",
      component: HtTabsComponent
    },
    {
      path: "/flowDesign",
      name: "flowDesign",
      component: HtTabsComponent
    },
    {
      path: "/asspFlowDesign",
      name: "asspFlowDesign",
      component: HtTabsComponent
    },
    {
      path: "/organization",
      name: "organization",
      component: HtTabsComponent,
      meta: {
        isReloadPage: true
      }
    },
    {
      path: "/businessObj",
      name: "businessObj",
      component: HtTabsComponent
    },
    {
      path: "/sysTypeManager",
      name: "sysTypeManager",
      component: HtTabsComponent,
      meta: {
        isReloadPage: true
      }
    },
    {
      path: "/schedulerManager",
      name: "schedulerManager",
      component: HtTabsComponent
    },
    {
      path: "/customChartManager",
      name: "customChartManager",
      component: HtTabsComponent
    },
    {
      path: "/reportManager",
      name: "reportManager",
      component: HtTabsComponent
    },
    {
      path: "/heiOrganization",
      name: "heiOrganization",
      component: HtTabsComponent
    },
    {
      path: "/reportManager/viewList",
      name: "viewList",
      component: () => import("@/components/form/customView/ViewList.vue")
    },
    {
      path: "/reportManager/flowChartEdit",
      name: "flowChartEdit",
      component: () => import("@/components/form/chart/FlowChartEdit.vue")
    },
    {
      path: "/flowSelectList",
      name: "flowSelectList",
      component: () => import("@/views/flowSelect/FlowSelectList.vue")
    },
    {
      path: "/agent",
      name: "agent",
      component: HtTabsComponent
    },
    {
      path: "/demo",
      name: "demo",
      component: HtTabsComponent
    },
    {
      path: "/formTemplateList",
      name: "formTemplateList",
      component: HtTabsComponent
    },
    {
      path: "/dataTemplateList",
      name: "dataTemplateList",
      component: HtTabsComponent
    },
    {
      path: "/executeJobList/:jobName",
      name: "executeJobList",
      component: HtTabsComponent,
      meta: {
        keepAlive: true //页面跳转重新渲染 默认不渲染
      }
    },
    {
      path: "/schedulerTriggerList/:jobName",
      name: "schedulerTriggerList",
      component: HtTabsComponent,
      meta: {
        keepAlive: true
      }
    },
    {
      path: "/portal",
      name: "portal",
      component: HtTabsComponent
    },
    {
      path: "/sysPropertiesManager",
      name: "sysPropertiesManager",
      component: HtTabsComponent
    },
    {
      path: "/sysExternalUniteList",
      name: "sysExternalUniteList",
      component: () =>
        import("@/views/system/sysExternalUnite/SysExternalUnite.vue")
    },
    {
      path: "/help",
      name: "help",
      component: HtTabsComponent
    },
    {
      path: "/systemLog",
      name: "systemLog",
      component: HtTabsComponent
    },
    {
      path: "/transferManager",
      name: "transferManager",
      component: () => import("@/views/flow/TransferManager.vue"),
      meta: {
        single: true
      }
    },
    {
      path: "/taskManager",
      name: "taskManager",
      component: () => import("@/views/flow/TaskManager.vue"),
      meta: {
        single: true
      }
    },
    {
      path: "/instanceManager",
      name: "instanceManager",
      component: () => import("@/views/flow/InstanceManager.vue"),
      meta: {
        single: true
      }
    },
    {
      path: "/templateMenu/:alias",
      name: "templateMenu",
      component: TemplateComponent,
      meta: {
        keepAlive: true //页面跳转重新渲染 默认不渲染
      }
    },
    {
      name: "gzrsjpz",
      path: "/worktimeManage",
      component: () => import("@/components/form/WorktimeManage.vue")
    },
    {
      name: "paramsLibrary",
      path: "/paramsLibrary",
      component: () => import("@/components/form/paramsLibrary.vue")
    },
    {
      name: "信息反馈活动关系",
      path: "/infoFeedBackRelation",
      component: () => import("@/views/flowSelect/infoFeedBackRelation.vue")
    },
    {
      name: "信息反馈管理信息关系",
      path: "/infoFeedBackRelationManage",
      component: () =>
        import("@/views/flowSelect/infoFeedBackRelationManage.vue")
    },
    {
      name: "关系维护",
      path: "/relationshipMarketing",
      component: emptyTemplate,
      children: [
        {
          name: "点将关系",
          path: "/djRelationship",
          component: () => import("@/views/flowSelect/FlowSelectList.vue")
        },
        {
          name: "招商权限配置",
          path: "/InvestmentConfigureList",
          component: () =>
            import("@/views/flowSelect/InvestmentConfigureList.vue")
        },
        {
          name: "营销补贴关系",
          path: "/yxbtShipMaintenance",
          component: () => import("@/views/flowSelect/YXBTShipMaintenance.vue")
        },
        {
          name: "点将查询配置",
          path: "/djQueryConfigureList",
          component: () => import("@/views/flowSelect/DjQueryConfigureList.vue")
        },
        {
          name: "建店应用关系",
          path: "/BuildShopRelation",
          component: () => import("@/views/flowSelect/BuildShopRelation.vue")
        }
      ]
    },
    {
      name: "djBaseManage",
      path: "/djBaseManage",
      component: HtTabsComponent,
      meta: {
        stage: ["5", "6"]
      }
    },
    {
      name: "djFormManage",
      path: "/djFormManage",
      component: HtTabsComponent,
      meta: {
        stage: "4"
      }
    },
    {
      name: "djFlowManageNew",
      path: "/djFlowManageNew",
      component: HtTabsComponent
    },
    {
      name: "点将财务配置",
      path: "/djBPMSetManage",
      component: () => import("@/views/flowSelect/djBPMSetManage.vue")
    }
  ]
});

router.beforeEach((to, from, next) => {
  // 进入页面之前先获取用户信息
  store.dispatch("login/loadCurrentUser").then(
    res => {
      next(vm => {
        vm.$root.$emit("load-currentUser-complete");
      });
    },
    err => {
      console.log("获取用户信息失败");
    }
  );
});

export default router;
