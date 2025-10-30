import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 电子书籍
  {
    name: "electronicBook",
    path: "/electronicBook",
    component: emptyTemplate,
    meta: {
      name: "电子书籍"
    },
    children: [
      {
        name: "electronicBookManage",
        path: "/electronicBookManage",
        meta: {
          name: "电子书籍管理",
          auth: true
        },
        component: () =>
          import("@/views/electronicBook/electronicBookManage.vue")
      },
      {
        name: "electronicBookList",
        path: "/electronicBookList",
        meta: {
          name: "电子书籍列表"
        },
        component: () => import("@/views/electronicBook/electronicBookList.vue")
      },
      {
        name: "electronicBookDetail",
        path: "/electronicBookDetail",
        meta: {
          name: "电子书籍详情"
        },
        component: () =>
          import("@/views/electronicBook/electronicBookDetail.vue")
      }
    ]
  }
];
