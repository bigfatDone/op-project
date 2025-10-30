module.exports = [
  {
    path: "/marketInformationFeedback",
    name: "marketInformationFeedback",
    component: () => import("@/views/marketInformationFeedback/index.vue"),
    props: true
  },
  {
    path: "/feedbackActivityList",
    name: "feedbackActivityList",
    component: () =>
      import("@/views/marketInformationFeedback/application/activityList.vue"),
    props: true
  },
  {
    path: "/applicationTask",
    name: "applicationTask",
    component: () =>
      import(
        "@/views/marketInformationFeedback/application/applicationTask.vue"
      ),
    props: true
  },
  {
    path: "/applicationForm",
    name: "applicationForm",
    component: () =>
      import(
        "@/views/marketInformationFeedback/application/applicationForm.vue"
      ),
    props: true
  },
  {
    path: "/applicationStart",
    name: "applicationStart",
    component: () =>
      import(
        "@/views/marketInformationFeedback/application/applicationStart.vue"
      ),
    props: true
  },
  {
    path: "/applicationDone",
    name: "applicationDone",
    component: () =>
      import(
        "@/views/marketInformationFeedback/application/applicationDone.vue"
      ),
    props: true
  },
  {
    path: "/feedbackApplicationForm",
    name: "feedbackApplicationForm",
    component: () =>
      import(
        "@/views/marketInformationFeedback/application/applicationForm.vue"
      ),
    props: true
  },
  {
    path: "/feedbackActivityLogList",
    name: "feedbackActivityLogList",
    component: () =>
      import("@/views/marketInformationFeedback/logs/activityLogList.vue"),
    props: true
  },
  {
    path: "/feedbackActivityLogDetail",
    name: "feedbackActivityLogDetail",
    component: () =>
      import("@/views/marketInformationFeedback/logs/activityLogDetail.vue"),
    props: true
  },
  // 函告
  {
    path: "/notifyLetter",
    name: "notifyLetter",
    component: () =>
      import("@/views/marketInformationFeedback/notifyLetter/index.vue"),
    props: true,
    meta: {
      keepAlive: true,
      isHome: true
    }
  },
  {
    path: "/notifyLetterDetail",
    name: "notifyLetterDetail",
    component: () =>
      import("@/views/marketInformationFeedback/notifyLetter/detail.vue"),
    props: true,
    meta: {
      toAppointRoute: "notifyLetter"
    }
  }
];
