module.exports = [
  {
    path: "/marketSubsidy",
    name: "marketSubsidy",
    component: () => import("@/components/marketSubsidy/marketSubsidy.vue"),
    props: true
  },
  {
    path: "/marketActivetyReport",
    name: "marketActivetyReport",
    component: () =>
      import("@/components/marketSubsidy/marketActivetyReport.vue"),
    props: true
  },
  {
    path: "/marketActivetyReportQuick",
    name: "marketActivetyReportQuick",
    component: () =>
      import("@/components/marketSubsidy/marketActivetyReportQuick.vue"),
    props: true
  },
  {
    path: "/marketActivityDetail",
    name: "marketActivityDetail",
    component: () =>
      import("@/components/marketSubsidy/marketActivityDetail.vue"),
    props: true
  },
  {
    path: "/marketActivityFill",
    name: "marketActivityFill",
    component: () =>
      import("@/components/marketSubsidy/marketActivityFill.vue"),
    props: true
  },
  {
    path: "/marketActivityIndependentDetail",
    name: "marketActivityIndependentDetail",
    component: () =>
      import("@/components/marketSubsidy/marketActivityIndependentDetail.vue"),
    props: true,
    meta: {
      isHome: true
    }
  },
  {
    path: "/marketActivitySpecialDetail",
    name: "marketActivitySpecialDetail",
    component: () =>
      import("@/components/marketSubsidy/marketActivitySpecialDetail.vue"),
    props: true,
    meta: {
      isHome: true
    }
  },
  {
    path: "/marketSubsidyReport",
    name: "marketSubsidyReport",
    component: () => import("@/components/marketSubsidy/reportRecord.vue"),
    props: true
  },
  {
    path: "/marketSubsidyReportQuick",
    name: "marketSubsidyReportQuick",
    component: () => import("@/components/marketSubsidy/reportRecordQuick.vue"),
    props: true
  },
  {
    path: "/marketAllAgent",
    name: "marketAllAgent",
    component: () =>
      import("@/components/marketSubsidy/marketAllAgentList.vue"),
    props: true
  },
  {
    path: "/insitutionExamine",
    name: "insitutionExamine",
    component: () =>
      import("@/components/marketSubsidy/oaInstitutionExamine.vue")
  },
  {
    path: "/groupDetail",
    name: "groupDetail",
    component: () => import("@/components/marketSubsidy/groupDetail.vue")
  }
];
