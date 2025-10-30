export default [
  {
    path: "/BSProjectManage",
    name: "BSProjectManage",
    component: () =>
      import("@/components/assp/buildShopManage/BSProjectManage.vue"),
    meta: {
      name: "建店项目管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/BSTRProjectManage",
    name: "BSTRProjectManage",
    component: () =>
      import("@/components/assp/buildShopManage/BSProjectManage.vue"),
    meta: {
      name: "建店项目支流",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/MyProjectManage",
    name: "MyProjectManage",
    component: () =>
      import("@/components/assp/buildShopManage/BSProjectManage.vue"),
    meta: {
      name: "我的项目管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/MyBSTRProjectManage",
    name: "MyBSTRProjectManage",
    component: () =>
      import("@/components/assp/buildShopManage/BSProjectManage.vue"),
    meta: {
      name: "我的项目支流",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/ProjectOrderManage",
    name: "ProjectOrderManage",
    component: () =>
      import("@/components/assp/buildShopManage/ProjectOrderManage.vue"),
    meta: {
      name: "项目单管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/TaskProgressManage",
    name: "TaskProgressManage",
    component: () =>
      import("@/components/assp/buildShopManage/TaskProgressManage.vue"),
    meta: {
      name: "任务进度管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/MyTaskManage",
    name: "MyTaskManage",
    component: () =>
      import("@/components/assp/buildShopManage/TaskProgressManage.vue"),
    meta: {
      name: "我的任务管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/TaskOrderManage",
    name: "TaskOrderManage",
    component: () =>
      import("@/components/assp/buildShopManage/TaskProgressManage.vue"),
    meta: {
      name: "任务单管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/BSTaskDetailView/:id/:dataId",
    name: "BSTaskDetailView",
    component: () => import("@/components/appConfig/taskDetail"),
    meta: {
      // name: "任务详情",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/BSTaskDetailHandle/:id/:dataId",
    name: "BSTaskDetailHandle",
    component: () => import("@/components/appConfig/taskDetail"),
    meta: {
      // name: "任务详情",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/BSTaskDetailTaskOrderHandle/:id/:dataId",
    name: "BSTaskDetailTaskOrderHandle",
    component: () => import("@/components/appConfig/taskDetail"),
    meta: {
      // name: "任务详情",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/BSTaskDetailRevise/:id/:dataId",
    name: "BSTaskDetailRevise",
    component: () => import("@/components/appConfig/taskDetail"),
    meta: {
      // name: "任务详情",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/BSProjectDetail/:id/:instId/:orgId",
    name: "BSProjectDetail",
    component: () => import("@/components/appConfig/projectDetail"),
    meta: {
      name: "项目详情",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/editBSProjectDetail/:id/:instId/:orgId",
    name: "editBSProjectDetail",
    component: () => import("@/components/appConfig/projectDetail"),
    meta: {
      name: "编辑项目详情",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/ProTemplateSet",
    name: "ProTemplateSet",
    component: () =>
      import("@/components/assp/buildShopManage/ProTemplateSet.vue"),
    meta: {
      name: "项目模板配置",
      appCode: "ASSP",
      subAppCode: "ASSPPC001",
      keepAlive: true
    }
  },
  {
    path: "/AddTemplate",
    name: "AddTemplate",
    component: () =>
      import("@/components/assp/buildShopManage/EditTemplate/EditTemplate.vue"),
    meta: {
      name: "新增项目模板",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/EditTemplate/:id",
    name: "EditTemplate",
    component: () =>
      import("@/components/assp/buildShopManage/EditTemplate/EditTemplate.vue"),
    meta: {
      name: "编辑项目模板",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/DataStatisticsReport",
    name: "DataStatisticsReport",
    component: () =>
      import("@/components/assp/buildShopManage/DataStatisticsReport.vue"),
    meta: {
      name: "项目明细表",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/BSDataTotalView",
    name: "BSDataTotalView",
    component: () =>
      import(
        "@/components/assp/buildShopManage/BSDataCenter/BSDataTotalView.vue"
      ),
    meta: {
      name: "项目数据总览",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/BSDataNodeView",
    name: "BSDataNodeView",
    component: () =>
      import(
        "@/components/assp/buildShopManage/BSDataCenter/BSDataNodeView.vue"
      ),
    meta: {
      name: "主流节点完成情况表",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/BSDataTaskView",
    name: "BSDataTaskView",
    component: () =>
      import(
        "@/components/assp/buildShopManage/BSDataCenter/BSDataTaskView.vue"
      ),
    meta: {
      name: "主流任务完成情况表",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/BSNewProject/:formKey",
    name: "BSDataTaskView",
    component: () => import("@/components/dialog/CommonDialog.vue"),
    meta: {
      name: "创建建店项目",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  }
];
