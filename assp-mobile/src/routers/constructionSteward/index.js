module.exports = [
  {
    path: "/constructionSteward/index",
    name: "constructionStewardIndex",
    meta: {
      noAuth: true,
      keepAlive: false
    },
    props: true,
    component: () => import("@/views/constructionSteward/index.vue")
  },
  {
    path: "/constructionSteward/timsIndex",
    name: "constructionStewardTimsIndex",
    meta: {
      noAuth: true,
      keepAlive: false
    },
    props: true,
    component: () => import("@/views/constructionSteward/index.vue")
  }
];
