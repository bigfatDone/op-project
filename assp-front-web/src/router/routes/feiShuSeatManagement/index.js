export default [
  {
    path: "/feiShuSeatManagement/list",
    name: "feiShuSeatManagementList",
    component: () => import("@/views/feiShuSeatManagement/feiShuSeatManagementList.vue"),
    meta: {
      name: "飞书席位管理",
      keepAlive: false
    },
    props: true
  },
  {
    path: "/feiShuSeatManagement/detail",
    name: "feiShuSeatManagementDetail",
    component: () => import("@/views/feiShuSeatManagement/feiShuSeatManagementDetail.vue"),
    meta: {
      name: "飞书席位详情",
      keepAlive: false
    },
    props: true
  },
  {
    path: "/feiShuSeatManagement/mtdsDetail",
    name: "feiShuSeatManagementMtdsDetail",
    component: () => import("@/views/feiShuSeatManagement/feiShuSeatManagementDetail.vue"),
    meta: {
      name: "飞书席位管理",
      keepAlive: false
    },
    props: true
  },
  {
    path: "/feiShuSeatManagement/buyMoreSeatDetailList",
    name: "buyMoreSeatDetailList",
    component: () => import("@/views/feiShuSeatManagement/buyMoreSeatDetailList.vue"),
    meta: {
      name: "增购席位明细",
      keepAlive: false
    },
    props: true
  },
  {
    path: "/feiShuSeatManagement/bpmList",
    name: "feiShuSeatManagementBpmList",
    component: () => import("@/views/feiShuSeatManagement/feiShuSeatManagementBpmList.vue"),
    meta: {
      name: "BPM结算明细",
      keepAlive: false
    },
    props: true
  }
];
