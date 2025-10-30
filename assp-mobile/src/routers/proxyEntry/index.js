module.exports = [
  {
    path: "/proxyEntry/index",
    name: "proxyEntryIndex",
    component: () => import("@/views/proxyEntry/index.vue"),
    meta: {
      noAuth: true,
      keepAlive: false
    },
    props: true
  },
  {
    path: "/proxyEntry/start",
    name: "proxyEntryStart",
    component: () => import("@/views/proxyEntry/start.vue"),
    meta: {
      keepAlive: false
    },
    props: true
  },
  {
    path: "/proxyEntry/entryList",
    name: "proxyEntryEntryList",
    component: () => import("@/views/proxyEntry/entryList.vue"),
    meta: {
      keepAlive: false
    },
    props: true
  }
];
