import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 内部活动填报管理
  {
    name: "feishu",
    path: "/feishu",
    component: emptyTemplate,
    meta: {
      name: "飞书页面"
    },
    children: [
      {
        name: "LinkPage",
        path: "/link-page",
        component: () => import("@/views/common/feishuLinkPage.vue")
      }
    ]
  }
];
