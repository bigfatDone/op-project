import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 内部活动填报管理
  {
    name: "subsidy",
    path: "/subsidy",
    component: emptyTemplate,
    meta: {
      name: "营销线补贴填报"
    },
    children: [
      {
        name: "activityList",
        path: "/activityList",
        meta: {
          name: "填报活动管理"
        },
        component: () => import("@/views/subsidy/activityList.vue")
      },
      {
        name: "activityPage",
        path: "/activityPage/:action",
        props: true,
        meta: {
          name: "创建/编辑活动"
        },
        component: () => import("@/views/subsidy/activityPage.vue")
      },
      {
        name: "detailList",
        path: "/detailList",
        props: true,
        meta: {
          name: "填报申请明细管理"
        },
        component: () => import("@/views/subsidy/detailList.vue")
      },
      {
        name: "promotionalMaterial",
        path: "/promotionalMaterial",
        props: true,
        meta: {
          name: "申请明细统计",
          keepAlive: true
        },
        component: () => import("@/views/subsidy/promotionalMaterial.vue")
      },
      {
        name: "fillInList",
        path: "/fillInList",
        props: true,
        meta: {
          name: "填报统计报表"
        },
        component: () => import("@/views/subsidy/fillInList.vue")
      },
      {
        name: "cdDetailList",
        path: "/cdDetailList",
        props: true,
        meta: {
          name: "厨电分销客户管理"
        },
        component: () => import("@/views/subsidy/cdDetailList.vue")
      },
      {
        name: "cdManageList",
        path: "/cdManageList",
        props: true,
        meta: {
          name: "厨电分销客户管理"
        },
        component: () => import("@/views/subsidy/cdDetailList.vue")
      }
    ]
  },
  {
    name: "supervisor",
    path: "/supervisor",
    component: emptyTemplate,
    meta: {
      name: "客服督导填报"
    },
    children: [
      {
        name: "supervisorActivityList",
        path: "/supervisorActivityList",
        meta: {
          name: "客服督导活动管理"
        },
        component: () => import("@/views/supervisor/activityList.vue")
      },
      {
        name: "supervisorActivityPage",
        path: "/supervisorActivityPage/:action",
        props: true,
        meta: {
          name: "创建/编辑客服督导活动"
        },
        component: () => import("@/views/supervisor/activityPage.vue")
      },
      {
        name: "supervisorDetailList",
        path: "/supervisorDetailList",
        props: true,
        meta: {
          name: "客服督导申请明细管理"
        },
        component: () => import("@/views/supervisor/detailList.vue")
      }
    ]
  },
  {
    name: "marketSubsidy",
    path: "/marketSubsidy",
    component: emptyTemplate,
    meta: {
      name: "营销线补贴填报"
    },
    children: [
      {
        name: "subsidyDashboard",
        path: "/subsidyDashboard",
        meta: {
          name: "营销补贴看板",
          keepAlive: true
        },
        component: () => import("@/views/dashboard/preview/subsidy/home.vue")
      },
      {
        name: "subsidyTaskInfo",
        path: "/subsidyTaskInfo",
        meta: {
          name: "节点数据统计",
          keepAlive: true
        },
        component: () =>
          import("@/views/dashboard/preview/subsidy/taskInfo.vue")
      },
      {
        name: "financeBpm",
        path: "/financeBpm",
        meta: {
          name: "营销补贴看板",
          keepAlive: true
        },
        component: () => import("@/views/dashboard/report/financeBpm.vue")
      },
      {
        name: "decorationAdvertisingForm",
        path: "/decorationAdvertisingForm",
        meta: {
          name: "补贴审核效率",
          keepAlive: false
        },
        component: () =>
          import(
            "@/views/dashboard/preview/subsidy/decorationAdvertisingForm.vue"
          )
      },
      {
        name: "subsidyDecorationAdvertising",
        path: "/subsidyDecorationAdvertising",
        meta: {
          name: "装修样品/广告补贴情况",
          keepAlive: true
        },
        component: () =>
          import("@/views/dashboard/preview/subsidy/decorationAdvertising.vue")
      },
      {
        name: "decorationAdvertisingLogs",
        path: "/decorationAdvertisingLogs",
        meta: {
          name: "查看发送记录",
          keepAlive: false
        },
        component: () =>
          import(
            "@/views/dashboard/preview/subsidy/decorationAdvertisingLogs.vue"
          )
      },
      {
        name: "decorationAdvertisingPreview",
        path: "/decorationAdvertisingPreview",
        meta: {
          name: "预览装修样品/广告补贴情况",
          keepAlive: true,
          single: true
        },
        component: () =>
          import(
            "@/views/dashboard/preview/subsidy/decorationAdvertisingPreview.vue"
          )
      },
      {
        name: "decorationAdvertisingPreviewPage",
        path: "/decorationAdvertisingPreviewPage/:pageType?",
        meta: {
          name: "预览装修样品/广告补贴情况",
          keepAlive: true
        },
        props: true,
        component: () =>
          import(
            "@/views/dashboard/preview/subsidy/decorationAdvertisingPreview.vue"
          )
      },
      {
        name: "marketSubsidyList",
        path: "/marketSubsidyList",
        meta: {
          name: "补贴项目配置",
          keepAlive: true
        },
        component: () => import("@/views/marketSubsidy/list.vue")
      },
      {
        name: "marketSubsidyDetail",
        path: "/marketSubsidyDetail/:action/:step",
        props: true,
        meta: {
          name: "创建/编辑补贴项目"
        },
        component: () => import("@/views/marketSubsidy/detail.vue"),
        children: [
          {
            name: "marketSubsidyDetailOne",
            path: "/marketSubsidyDetail/:action/:step/one",
            props: true,
            meta: {
              name: ""
            },
            component: () => import("@/views/marketSubsidy/detailOne.vue")
          },
          {
            name: "marketSubsidyDetailTwo",
            path: "/marketSubsidyDetail/:action/:step/two",
            props: true,
            meta: {
              name: ""
            },
            component: () => import("@/views/marketSubsidy/detailTwo.vue")
          },
          {
            name: "marketSubsidyDetailThree",
            path: "/marketSubsidyDetail/:action/:step/three",
            props: true,
            meta: {
              name: ""
            },
            component: () => import("@/views/marketSubsidy/detailThree.vue")
          },
          {
            name: "marketSubsidyDetailFour",
            path: "/marketSubsidyDetail/:action/:step/four",
            props: true,
            meta: {
              name: ""
            },
            component: () => import("@/views/marketSubsidy/detailRule.vue")
          }
        ]
      },
      {
        name: "marketSubsidyActivity",
        path: "/marketSubsidyActivity",
        meta: {
          name: "填报活动管理",
          keepAlive: true
        },
        component: () => import("@/views/marketSubsidy/activity.vue")
      },
      {
        name: "marketSubsidyActivityPage",
        path: "/marketSubsidyActivityPage/:action",
        props: true,
        meta: {
          name: "创建/编辑活动"
        },
        component: () => import("@/views/marketSubsidy/activityPage.vue")
      },
      {
        name: "marketSubsidyDetailList",
        path: "/marketSubsidyDetailList",
        props: true,
        meta: {
          name: "填报申请明细管理",
          keepAlive: true
        },
        component: () => import("@/views/marketSubsidy/detailList.vue")
      },
      {
        name: "marketSubsidyDetailListQuick",
        path: "/marketSubsidyDetailListQuick",
        props: true,
        meta: {
          name: "填报申请明细管理",
          keepAlive: true,
          single: true
        },
        component: () => import("@/views/marketSubsidy/detailListQuick.vue")
      },
      {
        name: "marketSubsidyBpmResultList",
        path: "/marketSubsidyBpmResultList",
        props: true,
        meta: {
          name: "BPM结算查询",
          keepAlive: true
        },
        component: () => import("@/views/marketSubsidy/bpmResultList.vue")
      },
      {
        name: "marketSubsidyAnomalyMonitoring",
        path: "/marketSubsidyAnomalyMonitoring",
        meta: {
          name: "业务异常监控",
          keepAlive: false
        },
        component: () => import("@/views/marketSubsidy/anomalyMonitoring.vue")
      },
      {
        name: "marketSubsidyStatList",
        path: "/marketSubsidyStatList",
        props: true,
        meta: {
          name: "申报数据统计",
          keepAlive: true
        },
        component: () => import("@/views/marketSubsidy/statList.vue")
      },
      {
        name: "internalNeeds",
        path: "/internalNeeds",
        props: true,
        meta: {
          name: "内部需求管理",
          keepAlive: true
        },
        component: () => import("@/views/marketSubsidy/internalNeeds.vue")
      },
      {
        name: "marketSubsidyEntityShopList",
        path: "/marketSubsidyEntityShopList",
        props: true,
        meta: {
          name: "实体门店列表",
          keepAlive: true
        },
        component: () => import("@/views/marketSubsidy/entityShopList.vue")
      },
      {
        name: "marketSubsidyFieldsList",
        path: "/marketSubsidyFieldsList",
        meta: {
          name: "附件下载管理"
        },
        component: () => import("@/views/marketSubsidy/fieldsList.vue")
      },
      {
        name: "marketSubsidyVersionList",
        path: "/marketSubsidyVersionList",
        meta: {
          name: "版本管理",
          keepAlive: false
        },
        component: () => import("@/views/marketSubsidy/versionList.vue")
      },
      {
        name: "marketSubsidyVersionDiff",
        path: "/marketSubsidyVersionDiff",
        meta: {
          name: "版本对比",
          keepAlive: false
        },
        component: () => import("@/views/marketSubsidy/versionDiff.vue")
      },
      {
        name: "serviceConfigurationManagement",
        path: "/serviceConfigurationManagement",
        meta: {
          name: "业务配置管理",
          keepAlive: false
        },
        component: () =>
          import("@/views/marketSubsidy/serviceConfigurationManagement.vue")
      },
      {
        name: "marketSubsidyGeneralDetailList",
        path: "/marketSubsidyGeneralDetailList",
        meta: {
          name: "通用补贴明细",
          keepAlive: false
        },
        component: () => import("@/views/marketSubsidy/generalDetailList.vue")
      },
      {
        name: "auditManageSystemList",
        path: "/auditManageSystemList",
        meta: {
          name: "审计制度管理",
          keepAlive: false
        },
        component: () => import("@/views/auditManage/systemList.vue")
      },
      {
        name: "auditManageVersionList",
        path: "/auditManageVersionList",
        meta: {
          name: "审计制度配置版本",
          keepAlive: false
        },
        component: () => import("@/views/auditManage/versionList.vue")
      },
      {
        name: "auditManageRuleList",
        path: "/auditManageRuleList",
        meta: {
          name: "审计制度配置规则",
          keepAlive: false
        },
        component: () => import("@/views/auditManage/ruleList.vue")
      },
      {
        name: "auditManageDetailList",
        path: "/auditManageDetailList",
        meta: {
          name: "审计明细管理",
          keepAlive: false
        },
        component: () => import("@/views/auditManage/detailList.vue")
      },
      {
        name: "auditManageAbnormalList",
        path: "/auditManageAbnormalList/:type/:classify/:year/:subsidyType",
        props: true,
        meta: {
          name: "查看异常明细",
          keepAlive: false
        },
        component: () => import("@/views/auditManage/abnormalList.vue")
      }
    ]
  },
  // 营销补贴待办
  {
    name: "groupSubsidy",
    path: "/groupSubsidy",
    component: emptyTemplate,
    meta: {
      name: "集团营销补贴"
    },
    children: [
      {
        name: "subsidyInstList",
        path: "/subsidyInstList",
        meta: {
          name: "流程单管理",
          keepAlive: true
        },
        component: () => import("@/views/flow/instList")
      },
      {
        name: "subsidyTaskList",
        path: "/subsidyTaskList",
        meta: {
          name: "任务单管理",
          keepAlive: true
        },
        component: () => import("@/views/flow/taskList")
      }
    ]
  },
  // 设置基本属性
  {
    name: "marketSubsidyBasicDetail",
    path: "/marketSubsidyBasicDetail",
    props: true,
    meta: {
      name: "",
      single: true
    },
    component: () => import("@/views/marketSubsidy/basicDetail.vue")
  },
  // 附件下载管理
  {
    name: "fields",
    path: "/fields",
    component: emptyTemplate,
    meta: {
      name: "附件下载管理"
    },
    children: [
      {
        name: "fieldsList",
        path: "/fieldsList",
        props: true,
        meta: {
          name: "附件下载管理"
        },
        component: () => import("@/views/marketSubsidy/fieldsList.vue")
      }
    ]
  },
  // 选择标准品订单
  {
    name: "selectStandardList",
    path: "/selectStandardList",
    props: true,
    meta: {
      name: "选择标准品订单",
      appCode: "ASCS",
      subAppCode: "ASCSPC001",
      keepAlive: true,
      single: true
    },
    component: () => import("@/views/marketSubsidy/selectStandardList.vue")
  }
];
