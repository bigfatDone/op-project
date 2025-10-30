export default [
  {
    path: "/myDjRecordList",
    name: "myDjRecordList",
    component: () => import("@/components/assp/myDjRecord/MyDjRecordList.vue"),
    meta: {
      name: "我的点将记录",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/marketDjRecordList",
    name: "marketDjRecordList",
    component: () =>
      import("@/components/assp/marketDjRecord/MarketDjRecordList.vue"),
    meta: {
      name: "商场点将查询",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/myDjRequestList",
    name: "myDjRequestList",
    component: () => import("@/components/assp/myDjReques/MyDjRequestList.vue"),
    meta: {
      name: "我的点将申请",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/myDjTask",
    name: "myDjTask",
    component: () => import("@/components/assp/myDjTask/MyDjTask.vue"),
    meta: {
      name: "点将任务",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/djsSelectList",
    name: "djsSelectList",
    component: () => import("@/components/assp/djsSelect/DjsSelectList.vue"),
    meta: {
      name: "我要点将"
      // keepAlive: true
    }
  },
  {
    path: "/jtdjQuery",
    name: "jtdjQuery",
    component: () => import("@/components/assp/djQuery/DjQuery.vue"),
    meta: {
      name: "集团点将查询",
      keepAlive: true,
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/serviceCountList",
    name: "serviceCountList",
    component: () =>
      import("@/components/assp/statistics/DjServiceCountList.vue"),
    meta: {
      name: "点将服务统计",
      keepAlive: true,
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/djProjectList",
    name: "djProjectList",
    component: () => import("@/components/assp/statistics/DjProjectList.vue"),
    meta: {
      name: "点将项目表查询",
      keepAlive: true,
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/djAbnormalList",
    name: "djAbnormalList",
    component: () => import("@/components/assp/statistics/DjAbnormalList.vue"),
    meta: {
      name: "点将异常查询",
      keepAlive: true,
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/report",
    name: "report",
    component: () => import("@/components/assp/statistics/report.vue"),
    meta: {
      name: "点将报表查询",
      keepAlive: true,
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    },
    children: [
      {
        path: "/report/zdyxMouthlyList",
        name: "zdyxMouthlyList",
        component: () =>
          import("@/components/assp/statistics/zdyxMouthlyList.vue"),
        meta: {
          name: "",
          keepAlive: true,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/report/djsStatusList",
        name: "djsStatusList",
        component: () =>
          import("@/components/assp/statistics/DjsStatusList.vue"),
        meta: {
          name: "",
          keepAlive: true,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/report/storeStatusList",
        name: "storeStatusList",
        component: () =>
          import("@/components/assp/statistics/StoreStatusList.vue"),
        meta: {
          name: "",
          keepAlive: true,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/report/ZZReport",
        name: "ZZReport",
        component: () => import("@/components/assp/statistics/ZZDJreport.vue"),
        meta: {
          name: "",
          keepAlive: true,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/report/ZZIncomeReport",
        name: "ZZIncomeReport",
        component: () =>
          import("@/components/assp/statistics/ZZDJincomeReport.vue"),
        meta: {
          name: "",
          keepAlive: true,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      }
    ]
  },
  {
    path: "/syxdjQuery",
    name: "syxdjQuery",
    component: () => import("@/components/assp/djQuery/DjQuery.vue"),
    meta: {
      name: "事业部点将查询",
      keepAlive: true,
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/bmdjQuery",
    name: "bmdjQuery",
    component: () => import("@/components/assp/djQuery/DjQuery.vue"),
    meta: {
      name: "部门点将查询",
      keepAlive: true,
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/pointGeneralManagement",
    name: "pointGeneralManagement",
    component: () => import("@/components/assp/djs/djsInfoList.vue"),
    meta: {
      name: "点将师维护",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/groupDjEnterConfig",
    name: "groupDjEnterConfig",
    component: () => import("@/components/assp/djs/groupDjEnterConfig.vue"),
    meta: {
      name: "集团内部点将入口配置",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/serveProjectManagement",
    name: "serveProjectManagement",
    component: () => import("@/components/assp/djs/serveProjectManagement.vue"),
    meta: {
      name: "服务项目管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/serveProjectManagementEdit/:id",
    name: "serveProjectManagementEdit",
    component: () =>
      import("@/components/assp/djs/serveProjectManagementEdit.vue"),
    meta: {
      name: "服务项目管理编辑",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/teamManageModal",
    name: "teamManageModal",
    component: () => import("@/components/assp/djs/teamManageModal.vue"),
    meta: {
      name: "团队模式管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/teamManageModalDetails",
    name: "teamManageModalCreate",
    component: () => import("@/components/assp/djs/teamManageModalDetails.vue"),
    meta: {
      name: "团队模式管理新增",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/teamManageModalDetails/:id",
    name: "teamManageModalEdit",
    component: () => import("@/components/assp/djs/teamManageModalDetails.vue"),
    meta: {
      name: "团队模式管理编辑",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/casePublicityManagement",
    name: "casePublicityManagement",
    component: () =>
      import("@/components/assp/djs/casePublicityManagement.vue"),
    meta: {
      name: "案例推广管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/casePublicityManagementEdit/:id",
    name: "casePublicityManagementEdit",
    component: () =>
      import("@/components/assp/djs/casePublicityManagementEdit.vue"),
    meta: {
      name: "案例推广管理详情",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/shopEvaluateSearch",
    name: "shopEvaluateSearch",
    component: () => import("@/components/assp/djs/shopEvaluateSearch.vue"),
    meta: {
      name: "商场评价查询",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/ServiceItemsList",
    name: "ServiceItemsList",
    component: () => import("@/components/assp/service/ServiceItemsList.vue"),
    meta: {
      name: "服务牌价维护",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/djBPMSet",
    name: "djBPMSet",
    component: () => import("@/components/assp/djBPMManage/djBPMSet.vue"),
    meta: {
      name: "点将财务配置",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/djBPMSearch",
    name: "djBPMSearch",
    component: () => import("@/components/assp/djBPMManage/djBPMSearch.vue"),
    meta: {
      name: "点将财务查询",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/djBPMSetEdit/:id",
    name: "djBPMSetEdit",
    component: () => import("@/components/assp/djBPMManage/djBPMSetEdit.vue"),
    meta: {
      name: "编辑点将财务配置",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/djBPMSetEdit",
    name: "djBPMSetCreate",
    component: () => import("@/components/assp/djBPMManage/djBPMSetEdit.vue"),
    meta: {
      name: "新增点将财务配置",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/djBPMSetEdit/:id/:type",
    name: "djBPMSetDetail",
    component: () => import("@/components/assp/djBPMManage/djBPMSetEdit.vue"),
    meta: {
      name: "点将财务配置详情",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/djAdjustManage",
    name: "djAdjustManage",
    component: () => import("@/components/assp/djBPMManage/djAdjustManage.vue"),
    meta: {
      name: "财务调整单查询",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/djBPMAdjustOrder",
    name: "djBPMAdjustOrder",
    component: () =>
      import("@/components/assp/djBPMManage/djBPMAdjustOrder.vue"),
    meta: {
      name: "财务对接明细查询",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/myInfoEdit",
    name: "myInfoEdit",
    component: () => import("@/components/assp/djs/myInfoEdit.vue"),
    meta: {
      name: "我的信息维护",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/pointGeneralRecord",
    name: "pointGeneralRecord",
    component: () => import("@/components/assp/djs/pointGeneralRecord.vue"),
    meta: {
      name: "点将记录",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/flowNodeConfig",
    name: "flowNodeConfig",
    component: () =>
      import("@/components/assp/djFlowManage/flowNodeConfig.vue"),
    meta: {
      name: "流程节点配置",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/djDataTotalView",
    name: "djDataTotalView",
    component: () => import("@/views/DJDataCenter/djDataTotalView.vue"),
    meta: {
      name: "点将数据总览",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/flowDataTable",
    name: "flowDataTable",
    component: () =>
      import("@/components/assp/flowDataManage/flowDataTable.vue"),
    meta: {
      name: "流程单管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/djTaskManage",
    name: "djTaskManage",
    component: () => import("@/views/djFlowManage/DjTaskManage.vue"),
    meta: {
      name: "点将单任务管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/djFlowInstance",
    name: "djFlowInstance",
    component: () => import("@/views/djFlowManage/DjFlowManage.vue"),
    meta: {
      name: "点将流程单管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  }
];
