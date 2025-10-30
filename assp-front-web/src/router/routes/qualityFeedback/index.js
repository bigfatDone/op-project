export default [
  {
    path: "/qualityFeedback/list",
    name: "qualityFeedbackList",
    component: () => import("@/views/qualityFeedback/list.vue"),
    meta: {
      name: "安装反馈记录",
      appCode: "ASCS",
      subAppCode: "ASCSPC001",
      keepAlive: true
    },
    props: true
  },
  {
    path: "/qualityFeedback/bpmList",
    name: "qualityFeedbackBpmList",
    component: () => import("@/views/qualityFeedback/bpmList.vue"),
    meta: {
      name: "安装结算明细",
      appCode: "ASCS",
      subAppCode: "ASCSPC001",
      keepAlive: true
    },
    props: true
  },
  {
    path: "/qualityFeedback/printChangeSize",
    name: "printChangeSize",
    component: () => import("@/views/qualityFeedback/printChangeSize.vue"),
    meta: {
      name: "打印改制标签",
      appCode: "ASCS",
      subAppCode: "ASCSPC001"
    }
  }
];
