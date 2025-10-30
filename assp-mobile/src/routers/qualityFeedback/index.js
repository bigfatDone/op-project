module.exports = [
  // 旧路由
  {
    path: "/qualityFeedback/external/index",
    name: "qualityFeedbackWhite",
    component: () => import("@/views/qualityFeedback/whiteHome.vue"),
    meta: {
      noAuth: true,
      keepAlive: false
    },
    props: true
  },
  {
    path: "/qualityFeedback/external/timsIndex",
    name: "qualityFeedbackWhiteTims",
    component: () => import("@/views/qualityFeedback/whiteHome.vue"),
    meta: {
      noAuth: true,
      keepAlive: false
    },
    props: true
  },
  {
    path: "/qualityFeedback/index",
    name: "qualityFeedbackOld",
    component: () => import("@/views/qualityFeedback/home.vue"),
    props: true,
    meta: {
      wxSdk: true
    }
  },
  {
    path: "/qualityFeedback/list",
    name: "qualityFeedbackListOld",
    meta: {
      keepAlive: true
    },
    component: () => import("@/views/qualityFeedbackOld/list.vue"),
    props: true
  },
  {
    path: "/qualityFeedback/start",
    name: "qualityFeedbackStartOld",
    component: () => import("@/views/qualityFeedbackOld/start.vue"),
    meta: {
      wxSdk: true
    }
  },
  {
    path: "/qualityFeedback/task",
    name: "qualityFeedbackTaskOld",
    component: () => import("@/views/qualityFeedbackOld/task.vue"),
    meta: {
      wxSdk: true
    }
  },
  {
    path: "/qualityFeedback/detail",
    name: "qualityFeedbackDetailOld",
    component: () => import("@/views/qualityFeedbackOld/detail.vue"),
    meta: {
      wxSdk: true
    }
  },
  {
    path: "/qualityFeedback/order",
    name: "qualityFeedbackOrderOld",
    meta: {
      keepAlive: true,
      wxSdk: true
    },
    props: true,
    component: () => import("@/views/qualityFeedbackOld/order.vue")
  },
  // 新路由
  {
    path: "/new/qualityFeedback/index",
    name: "qualityFeedback",
    component: () => import("@/views/qualityFeedback/home.vue"),
    props: true,
    meta: {
      keepAlive: false,
      isHome: true,
      wxSdk: true
    }
  },
  {
    path: "/new/qualityFeedback/list",
    name: "qualityFeedbackList",
    meta: {
      keepAlive: false
    },
    component: () => import("@/views/qualityFeedback/list.vue"),
    props: true
  },
  {
    path: "/new/qualityFeedback/start",
    name: "qualityFeedbackStart",
    component: () => import("@/views/qualityFeedback/start.vue"),
    meta: {
      wxSdk: true
    }
  },
  {
    path: "/new/qualityFeedback/task",
    name: "qualityFeedbackTask",
    component: () => import("@/views/qualityFeedback/task.vue"),
    meta: {
      wxSdk: true
    }
  },
  {
    path: "/new/qualityFeedback/detail",
    name: "qualityFeedbackDetail",
    component: () => import("@/views/qualityFeedback/detail.vue")
  },
  {
    path: "/new/qualityFeedback/order",
    name: "qualityFeedbackOrder",
    meta: {
      keepAlive: true
    },
    props: true,
    component: () => import("@/views/qualityFeedback/order.vue")
  },
  {
    path: "/new/qualityFeedback/myStart",
    name: "qualityFeedbackMyStart",
    meta: {
      keepAlive: false,
      wxSdk: true
    },
    props: true,
    component: () => import("@/views/qualityFeedback/myStart.vue")
  },
  {
    path: "/new/qualityFeedback/changeSizeStart",
    name: "changeSizeStart",
    meta: {
      keepAlive: false,
      wxSdk: true
    },
    props: true,
    component: () => import("@/views/qualityFeedback/changeSizeStart.vue")
  },
  {
    path: "/new/qualityFeedback/replenishTask",
    name: "qualityFeedbackReplenishTask",
    meta: {
      keepAlive: false,
      wxSdk: true
    },
    props: true,
    component: () => import("@/views/qualityFeedback/replenishTask.vue")
  }
];
