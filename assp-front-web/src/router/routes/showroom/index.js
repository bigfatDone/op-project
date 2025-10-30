import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 内部活动填报管理
  {
    name: "showroom",
    path: "/showroom",
    component: emptyTemplate,
    meta: {
      name: "商场展厅线上申请"
    },
    children: [
      {
        name: "showroomList",
        path: "/showroomList",
        meta: {
          name: "展厅管理",
          keepAlive: true
        },
        component: () => import("@/views/showroom/manageList.vue")
      },
      {
        name: "showroomStatisticsList",
        path: "/showroomStatisticsList",
        props: true,
        meta: {
          name: "展厅统计报表",
          keepAlive: true
        },
        component: () => import("@/views/showroom/statisticsList.vue")
      },
      {
        name: "showroomPersonnelDetails",
        path: "/showroomPersonnelDetails",
        props: true,
        meta: {
          name: "展厅使用人员明细",
          keepAlive: true
        },
        component: () => import("@/views/showroom/showroomPersonnelDetails.vue")
      },
      {
        name: "showroomAppay",
        path: "/showroomApply",
        props: true,
        meta: {
          name: "我要申请"
        },
        component: () => import("@/views/showroom/showroomApply.vue")
      },
      {
        name: "showroomApplyList",
        path: "/showroomApplyList",
        props: true,
        meta: {
          name: "我的申请记录"
        },
        component: () => import("@/views/showroom/showroomApplyList.vue")
      }
    ]
  }
];
