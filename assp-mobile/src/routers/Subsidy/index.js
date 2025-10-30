module.exports = [
  {
    path: "/subsidy",
    name: "subsidy",
    component: () => import("@/components/subsidy/subsidy.vue"),
    props: true
  },
  {
    path: "/allAgent",
    name: "allAgent",
    component: () => import("@/components/subsidy/allAgentList.vue"),
    props: true
  },
  {
    path: "/agentDetail",
    name: "agentDetail",
    component: () => import("@/components/subsidy/agentDetail.vue"),
    props: true
  },
  {
    path: "/commonReport",
    name: "commonReport",
    component: () => import("@/components/subsidy/commonReport.vue"),
    props: true
  },
  {
    path: "/activetyReport",
    name: "activetyReport",
    component: () => import("@/components/subsidy/activetyReport.vue"),
    props: true
    // meta: {
    //   keepAlive: true,
    //   isBack: true
    // }
  },
  {
    path: "/reportRecord",
    name: "reportRecord",
    component: () => import("@/components/subsidy/reportRecord.vue"),
    props: true
  },
  {
    path: "/activityDetail",
    name: "activityDetail",
    component: () => import("@/components/subsidy/activityDetail.vue"),
    props: true
  },
  {
    path: "/supervisor",
    name: "supervisor",
    component: () => import("@/components/subsidy/supervisor.vue"),
    props: true
  },
  {
    path: "/superviseRecordList",
    name: "superviseRecordList",
    component: () => import("@/components/subsidy/superviseRecordList.vue"),
    props: true
  },
  {
    path: "/vTodo",
    name: "vTodo",
    component: () => import("@/components/subsidy/vTodo.vue"),
    props: true
  },
  {
    path: "/vMarketingTaskCenter",
    name: "vMarketingTaskCenter",
    component: () => import("@/components/subsidy/vMarketingTaskCenter.vue"),
    props: true
  },
  {
    path: "/IframePage/:title/:src",
    name: "IframePage",
    component: () => import("@/components/subsidy/components/IframePage.vue"),
    props: true
  }
];
