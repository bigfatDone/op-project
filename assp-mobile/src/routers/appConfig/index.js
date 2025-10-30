module.exports = [
  {
    path: "/appTest",
    name: "appTest",
    component: () => import("@/components/appConfig/appTest.vue"),
    props: true
  },
  {
    path: "/appTask",
    name: "appTask",
    component: () => import("@/components/appConfig/appTask.vue"),
    props: true
  },
  {
    path: "/appOverdueTask",
    name: "appOverdueTask",
    component: () => import("@/components/appConfig/appTask.vue"),
    props: true
  },
  {
    path: "/appTaskDetailView/:id/:dataId",
    name: "appTaskDetailView",
    component: () => import("@/components/appConfig/appTaskDetail.vue"),
    props: true
  },
  {
    path: "/appTaskDetailHandle/:id/:dataId",
    name: "appTaskDetailHandle",
    component: () => import("@/components/appConfig/appTaskDetail.vue"),
    props: true
  },
  {
    path: "/appProject",
    name: "appProject",
    component: () => import("@/components/appConfig/appProject.vue"),
    props: true
  },
  {
    path: "/appProjectDetailView/:id/:instId/:orgId/:name",
    name: "appProjectDetailView",
    component: () => import("@/components/appConfig/appProjectDetail.vue"),
    props: true
  },
  {
    path: "/appOverdueProject",
    name: "appOverdueProject",
    component: () => import("@/components/appConfig/appProject.vue"),
    props: true
  },
  {
    path: "/appOverdueingProject",
    name: "appOverdueingProject",
    component: () => import("@/components/appConfig/appProject.vue"),
    props: true
  },
  {
    path: "/BSViewFile/:id",
    name: "BSViewFile",
    component: () => import("@/components/appConfig/BSViewFile.vue"),
    props: true
  }
];
