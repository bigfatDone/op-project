import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 内部活动填报管理
  {
    name: "短信模板管理",
    path: "/subsidy",
    component: emptyTemplate,
    meta: {
      name: "短信模板管理"
    },
    children: [
      {
        name: "业务模板管理",
        path: "/templateManage",
        meta: {
          name: "业务模板管理"
        },
        component: () => import("@/views/shortMessageManage/templateManage.vue")
      }
    ]
  }
];
