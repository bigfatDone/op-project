export default [
  {
    name: "businessApply",
    path: "/marketMainInfo/businessApply",
    meta: {
      name: "发起经销商退出申请",
    },
    component: () => import("@/views/marketMainInfo/businessApply.vue")
  },
  {
    name: "manageArea",
    path: "/marketMainInfo/manageArea",
    meta: {
      name: "请选择经营权",
    },
    component: () => import("@/views/marketMainInfo/manageArea.vue")
  }
];
