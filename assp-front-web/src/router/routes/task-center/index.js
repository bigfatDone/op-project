export default [
  {
    path: "/v-todo",
    name: "v-todo",
    component: () => import("@/components/flow/todo.vue"),
    meta: {
      name: "待办任务",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/v-done",
    name: "v-done",
    component: () => import("@/components/flow/done.vue"),
    meta: {
      name: "已办任务",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/v-request",
    name: "v-request",
    component: () => import("@/components/flow/myRequest.vue"),
    meta: {
      name: "我申请的",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/v-myDraft",
    name: "v-myDraft",
    component: () => import("@/components/flow/myDraft.vue"),
    meta: {
      name: "我的草稿",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/v-todoRead",
    name: "v-todoRead",
    component: () => import("@/components/flow/todoRead.vue"),
    meta: {
      name: "待阅任务",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/v-doneRead",
    name: "v-doneRead",
    component: () => import("@/components/flow/doneRead.vue"),
    meta: {
      name: "已阅任务",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/v-myRead",
    name: "v-myRead",
    component: () => import("@/components/flow/myRead.vue"),
    meta: {
      name: "我传阅的",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/v-myDelegate",
    name: "v-myDelegate",
    component: () => import("@/components/flow/myDelegate.vue"),
    meta: {
      name: "我传办的",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  },
  {
    path: "/asspTaskMtdsMenu",
    name: "asspTaskMtdsMenu",
    component: () => import("@/components/flow/asspTaskMtdsMenu2.vue"),
    meta: {
      single: true,
      name: "营销支持任务",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    }
  }
];
