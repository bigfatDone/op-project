export default [
  {
    path: "/customerManagementList",
    name: "customerManagementList",
    meta: {
      name: "意向客户管理",
      appCode: "ZSGL",
      subAppCode: "ZSGLPC001"
    },
    component: () => import("@/components/assp/customer/customerManagement.vue")
  },
  {
    path: "/customerManagementEdit/:id",
    name: "customerManagementEdit",
    component: () =>
      import("@/components/assp/customer/customerManagementEdit.vue"),
    meta: {
      name: "客户信息编辑",
      appCode: "ZSGL",
      subAppCode: "ZSGLPC001"
    }
  },
  {
    path: "/customerManagementAdd",
    name: "customerManagementAdd",
    component: () =>
      import("@/components/assp/customer/customerManagementEdit.vue"),
    meta: {
      name: "客户信息新增",
      appCode: "ZSGL",
      subAppCode: "ZSGLPC001"
    }
  },
  {
    path: "/StatisticalAnalysis",
    name: "StatisticalAnalysis",
    meta: {
      name: "统计分析",
      appCode: "ZSGL",
      subAppCode: "ZSGLPC001"
    },
    component: () =>
      import("@/components/assp/customer/StatisticalAnalysis.vue")
  },
  {
    path: "/CRMList",
    name: "CRMList",
    meta: {
      name: "客户管理",
      appCode: "ZSGL",
      subAppCode: "ZSGLPC001"
    },
    component: () => import("@/components/assp/customer/CRMList.vue")
  },
  {
    path: "/CRMEdit/:id",
    name: "CRMEdit",
    meta: {
      name: "客户跟进",
      appCode: "ZSGL",
      subAppCode: "ZSGLPC001"
    },
    component: () => import("@/components/assp/customer/CRMEdit.vue")
  },
  {
    path: "/investmentAreaList",
    name: "investmentAreaList",
    meta: {
      name: "招商联系人",
      appCode: "ZSGL",
      subAppCode: "ZSGLPC001"
    },
    component: () => import("@/components/assp/customer/InvestmentAreaList.vue")
  },
  {
    path: "/investmentAreaAdd",
    name: "investmentAreaAdd",
    component: () =>
      import("@/components/assp/customer/InvestmentAreaEdit.vue"),
    meta: {
      name: "招商联系人新增",
      appCode: "ZSGL",
      subAppCode: "ZSGLPC001"
    }
  },
  {
    path: "/investmentAreaEdit/:id",
    name: "investmentAreaEdit",
    component: () =>
      import("@/components/assp/customer/InvestmentAreaEdit.vue"),
    meta: {
      name: "招商联系人编辑",
      appCode: "ZSGL",
      subAppCode: "ZSGLPC001"
    }
  },
  {
    path: "/investPopularizeManage",
    name: "investPopularizeManage",
    component: () =>
      import("@/components/assp/customer/InvestPopularizeManage.vue"),
    meta: {
      name: "招商推广人管理",
      appCode: "ZSGL",
      subAppCode: "ZSGLPC001"
    }
  },
  {
    path: "/investPopularizeManageAdd",
    name: "investPopularizeManageAdd",
    component: () =>
      import("@/components/assp/customer/InvestPopularizeManageAdd.vue"),
    meta: {
      appCode: "ZSGL",
      subAppCode: "ZSGLPC001"
    }
  },
  {
    path: "/investPopularizeManageEdit",
    name: "investPopularizeManageEdit",
    component: () =>
      import("@/components/assp/customer/InvestPopularizeManageEdit.vue"),
    meta: {
      name: "招商推广人编辑",
      appCode: "ZSGL",
      subAppCode: "ZSGLPC001"
    }
  }
];
