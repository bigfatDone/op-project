export default [
  // 纯表单
  {
    name: "onlyForm",
    path: "/onlyForm",
    component: () => import("@/views/form/onlyForm.vue"),
    meta: {
      single: true
    }
  }
];
