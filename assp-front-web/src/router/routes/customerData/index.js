import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  {
    name: "customerDataManage",
    path: "/customerDataManage",
    component: emptyTemplate,
    meta: {
      name: "调查数据管理"
    },
    children: [
      {
        path: "/customerData",
        name: "customerData",
        component: () => import("@/components/customerData/index.vue"),
        meta: {
          name: "调查数据列表(导入)",
          keepAlive: true,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/customerSystem",
        name: "customerSystem",
        component: () => import("@/components/customerData/customerSystem.vue"),
        meta: {
          name: "调查数据列表(系统)",
          keepAlive: true,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/customerData/applyData",
        name: "customerDataApplyData",
        component: () => import("@/components/customerData/applyData.vue"),
        meta: {
          name: "申请明细统计",
          keepAlive: true,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/customerData/rightsManage",
        name: "customerDataRightsManage",
        component: () => import("@/components/customerData/rightsManage.vue"),
        meta: {
          name: "明细权限管理",
          keepAlive: true,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/customerData/allDataOld",
        name: "customerDataAllDataOld",
        component: () =>
          import("@/components/customerData/customerDataOld.vue"),
        meta: {
          name: "客情调查明细",
          keepAlive: true,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/customerData/allData",
        name: "customerDataAllData",
        component: () => import("@/components/customerData/customerData.vue"),
        meta: {
          name: "客情调查明细",
          keepAlive: true,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      },
      {
        path: "/customerData/toElecSignPage",
        name: "toElecSignPage",
        component: () => import("@/components/customerData/toElecSignPage.vue"),
        meta: {
          name: "跳转电子签名页面",
          keepAlive: false,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      }
    ]
  }
];
