export default [
  {
    path: "/externalInstaller/list",
    name: "externalInstallerList",
    component: () => import("@/views/externalInstaller/list.vue"),
    meta: {
      name: "外部安装工管理",
      appCode: "ASCS",
      subAppCode: "ASCSPC001",
      keepAlive: true
    },
    props: true
  }
];
