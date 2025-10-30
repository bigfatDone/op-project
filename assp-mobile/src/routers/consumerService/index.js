module.exports = [
  {
    path: "/consumerService",
    name: "consumerService",
    component: () => import("@/views/consumerService/index.vue"),
    props: true,
    meta: {
      keepAlive: false,
      isHome: true
    }
  },
  {
    path: "/consumerServiceList",
    name: "consumerServiceList",
    component: () => import("@/views/consumerService/list.vue"),
    props: true
  },
  {
    path: "/consumerServiceTodo",
    name: "consumerServiceTodo",
    component: () => import("@/views/consumerService/todo.vue"),
    props: true
  },
  {
    path: "/consumerServiceDetail",
    name: "consumerServiceDetail",
    component: () => import("@/views/consumerService/detail.vue"),
    props: true
  },
  {
    path: "/newConsumerServiceList/:type",
    name: "newConsumerServiceList",
    component: () => import("@/views/consumerService/newList.vue"),
    props: true
  },
  {
    path: "/newConsumerServiceApply/:type",
    name: "newConsumerServiceApply",
    component: () => import("@/views/consumerService/salesService/salesServiceApply.vue"),
    props: true
  }
];
