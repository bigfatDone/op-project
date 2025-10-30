import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 内部活动填报管理
  {
    name: "apptest",
    path: "/apptest",
    component: emptyTemplate,
    meta: {
      name: "应用测试"
    },
    children: [
      {
        name: "proList",
        path: "/proList",
        meta: {
          name: "应用表单测试",
        },
        component: () => import("@/views/apptest/proList.vue")
      },
      {
        name: "preViewAppForm",
        path: "/preViewAppForm",
        meta: {
          single: true
        },
        component: () => import("@/views/apptest/appFormDemo.vue")
      }
    ]
  }
];
