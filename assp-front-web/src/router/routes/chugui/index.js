import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 内部活动填报管理
  {
    name: "chuguiShopPm",
    path: "/chuguiShopPm",
    component: emptyTemplate,
    meta: {
      name: "橱柜店面流程管理"
    },
    children: [
      {
        name: "shopRectify",
        path: "/shopRectify",
        meta: {
          name: "店面整改"
        },
        component: () =>
          import("@/components/assp/activeFillMange/shopRectification.vue")
      },
      {
        name: "shopCheck",
        path: "/shopCheck",
        meta: {
          name: "店面验收"
        },
        component: () =>
          import("@/components/assp/activeFillMange/shopRectification.vue")
      }
    ]
  }
];
