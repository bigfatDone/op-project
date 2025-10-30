module.exports = [
  {
    path: "/yiguiShopInfo",
    name: "yiguiShopInfo",
    component: () => import("@/views/yiguiShopInfo/index.vue"),
    props: true
  },
  {
    path: "/shopInfoDetail",
    name: "shopInfoDetail",
    component: () => import("@/views/yiguiShopInfo/detail.vue"),
    props: true
  }
];
