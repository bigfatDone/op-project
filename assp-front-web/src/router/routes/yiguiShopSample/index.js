import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 内部活动填报管理
  {
    name: "yiguiShopSample",
    path: "/yiguiShopSample",
    component: emptyTemplate,
    meta: {
      name: "衣柜店面信息管理"
    },
    children: [
      {
        name: "yiguiShopSampleList",
        path: "/yiguiShopSampleList",
        meta: {
          name: "衣柜店面信息查询"
        },
        component: () =>
          import("@/views/yiguiShopSample/yiguiShopSampleList.vue")
      },
      {
        name: "infoSearch",
        path: "/infoSearch",
        meta: {
          name: "店面信息管理",
          keepAlive: true
        },
        component: () =>
          import("@/views/yiguiShopSample/yiguiShopInfoManager.vue")
      },
      {
        name: "shopSampleDetail",
        path: "/shopSampleDetail/:type",
        component: () => import("@/views/yiguiShopSample/shopSampleDetail.vue"),
        props: true
      },
      {
        name: "marketDetail",
        path: "/marketDetail/:type/:orgId",
        component: () => import("@/views/yiguiShopSample/marketInfoDetail.vue"),
        props: true
      }
    ]
  }
];
