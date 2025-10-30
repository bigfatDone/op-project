module.exports = [
  {
    path: "/flowStart",
    name: "flowStart",
    component: () => import("@/views/flow/start.vue"),
    props: true,
    meta: {
      wxSdk: true
    }
  },
  {
    path: "/noDraft/flowStart",
    name: "flowStartNoDraft",
    component: () => import("@/views/flow/startNoDraft.vue"),
    props: true,
    meta: {
      wxSdk: true
    }
  },
  {
    path: "/flowTask",
    name: "flowTask",
    component: () => import("@/views/flow/task.vue"),
    props: true,
    meta: {
      wxSdk: true
    }
  },
  {
    path: "/flowDone",
    name: "flowDone",
    component: () => import("@/views/flow/done.vue"),
    props: true
  },
  {
    path: "/flowToRead",
    name: "flowToRead",
    component: () => import("@/views/flow/toRead.vue")
  },
  {
    path: "/flowMessageRead",
    name: "messageRead",
    component: () => import("@/views/flow/messageRead.vue")
  }
];
