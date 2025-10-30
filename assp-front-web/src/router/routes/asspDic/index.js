import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  {
    name: "asspDicManage",
    path: "/asspDicManage",
    component: emptyTemplate,
    meta: {
      name: "ASSP字典管理"
    },
    children: [
      {
        name: "configList",
        path: "/configList",
        meta: {
          name: "字典配置",
        },
        component: () => import("@/views/asspDic/configList.vue")
      },
      {
        name: "configDetail",
        path: "/configDetail",
        meta: {
          name: "字典配置详情"
        },
        component: () => import("@/views/asspDic/configDetail.vue")
      }
    ]
  }
];
