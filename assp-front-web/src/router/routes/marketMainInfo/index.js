import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 经销商主数据管理
  {
    name: "marketMainInfo",
    path: "/marketMainInfo",
    component: emptyTemplate,
    meta: {
      name: "经销商主信息管理"
    },
    children: [
      {
        name: "businessApplyManage",
        path: "/marketMainInfo/businessApplyManage",
        meta: {
          name: "业务申请管理",
        },
        component: () => import("@/views/marketMainInfo/businessApplyManage.vue")
      },
      {
        name: "applyDetails",
        path: "/marketMainInfo/applyDetails",
        meta: {
          name: "申请明细列表",
          keepAlive: true,
        },
        component: () => import("@/views/groupInvestment/ExitProcessList.vue")
      }
    ]
  }
];
