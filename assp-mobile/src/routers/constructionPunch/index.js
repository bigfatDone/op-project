import routeName from "./routeName";

export default [
  {
    path: "/constructionPunch",
    name: routeName.CONSTRUCTION_PUNCH,
    component: () => import("@/views/constructionPunch/index.vue"),
    props: true,
    meta: {
      keepAlive: false,
      wxSdk: true
    }
  },
  {
    path: "/constructionPunch/external",
    name: routeName.CONSTRUCTION_PUNCH_WHITE,
    component: () => import("@/views/constructionPunch/whiteIndex.vue"),
    props: true,
    meta: {
      noAuth: true,
      keepAlive: false,
      wxSdk: true
    }
  },
  {
    path: "/constructionPunch/customerList",
    name: routeName.CONSTRUCTION_CUSTOMER_LIST,
    component: () => import("@/views/constructionPunch/customerList.vue"),
    props: true,
    meta: {
      keepAlive: false,
      isHome: false
    }
  },
  {
    path: "/constructionPunch/leftoverList",
    name: routeName.CONSTRUCTION_LEFT_OVER,
    component: () =>
      import("@/views/constructionPunch/leftover/leftoverList.vue"),
    props: true,
    meta: {
      keepAlive: false,
      isHome: false
    }
  },
  {
    path: "/constructionPunch/customerDetail/customerDetail",
    name: routeName.CUSTOMER_DETAIL,
    component: () =>
      import("@/views/constructionPunch/customerDetail/customerDetail.vue"),
    props: true
  },
  {
    path: "/constructionPunch/customerDetail/clockIn",
    name: routeName.CUSTOMER_DETAIL_CLOCK_IN,
    component: () =>
      import("@/views/constructionPunch/customerDetail/clockIn.vue"),
    props: true
  },
  {
    path: "/constructionPunch/customerDetail/orderDetail",
    name: routeName.CUSTOMER_ORDER_DETAIL,
    component: () =>
      import("@/views/constructionPunch/customerDetail/orderDetail.vue"),
    props: true
  },
  {
    path: "/constructionPunch/myPunch/punchList",
    name: routeName.MY_PUNCH_LIST,
    component: () => import("@/views/constructionPunch/myPunch/punchList.vue"),
    props: true,
    meta: {
      keepAlive: true,
      isHome: false
    }
  },
  {
    path: "/constructionPunch/myPunch/punchDetail",
    name: routeName.MY_PUNCH_DETAIL,
    component: () =>
      import("@/views/constructionPunch/myPunch/punchDetail.vue"),
    props: true
  },
  {
    path: "/constructionPunch/myPunch/updatePunchDetail",
    name: routeName.MY_PUNCH_UPDATE_DETAIL,
    component: () =>
      import("@/views/constructionPunch/myPunch/updatePunchDetail.vue"),
    props: true
  },
  {
    path: "/constructionPunch/shopInstall/list",
    name: routeName.SHOP_INSTALL,
    component: () => import("@/views/constructionPunch/shopInstall/list.vue"),
    props: true,
    meta: {
      keepAlive: true,
      isHome: false
    }
  },
  {
    path: "/constructionPunch/myWarranty/index",
    name: routeName.MY_WARRANTY_CARD,
    component: () => import("@/views/constructionPunch/myWarranty/index.vue"),
    props: true,
    meta: {
      keepAlive: true,
      isHome: false
    }
  },
  {
    path: "/constructionPunch/myWarranty/detail",
    name: routeName.MY_WARRANTY_DETAIL,
    component: () => import("@/views/constructionPunch/myWarranty/detail.vue"),
    props: true,
    meta: {
      keepAlive: false,
      isHome: false
    }
  },
  {
    path: "/constructionPunch/myWarranty/activeWarranty",
    name: routeName.ACTIVE_WARRANTY,
    component: () =>
      import("@/views/constructionPunch/myWarranty/activeWarranty.vue"),
    props: true,
    meta: {
      keepAlive: true,
      isHome: false
    }
  }
];
