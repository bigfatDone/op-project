import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 内部活动填报管理
  {
    name: "regulation",
    path: "/regulation",
    component: emptyTemplate,
    meta: {
      name: "集团制度管理"
    },
    children: [
      {
        name: "PublishList",
        path: "/PublishList",
        meta: {
          name: "制度发布列表"
        },
        component: () => import("@/views/regulation/PublishList.vue")
      },
      {
        name: "PublishDetail",
        path: "/PublishDetail/add",
        props: true,
        meta: {
          name: "制度维护发布"
        },
        component: () => import("@/views/regulation/PublishDetail.vue")
      },
      {
        name: "PublishDetailView",
        path: "/PublishDetail/view",
        props: true,
        meta: {
          name: "制度详情"
        },
        component: () => import("@/views/regulation/PublishDetail.vue")
      },
      {
        name: "StoreReceiveList",
        path: "/StoreReceiveList",
        props: true,
        meta: {
          name: "商场签收统计报表"
        },
        component: () => import("@/views/regulation/StoreReceiveList.vue")
      }
    ]
  }
];
