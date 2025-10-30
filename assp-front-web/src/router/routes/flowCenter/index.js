import emptyTemplate from "@/views/emptyTemplate.vue";
export const FLOW_CATEGORY = {
  // 营销补贴
  YXBT: "YXBT",
  // 安装反馈
  AZFK: "AZFK",
  // 营销填报
  YZTBXM: "YXTBXM",
  // 售后反馈
  SHFKXM: "SHFKXM",
  // 招商流程
  ZSLC: "ZSLC",
  // 飞书席位
  FSXW: "FSXW"
};
export default [
  // 工作流通用页面
  {
    name: "flowCenter",
    path: "/flowCenter",
    component: emptyTemplate,
    meta: {
      name: "工作流审批页面"
    },
    children: [
      // 任务处理
      {
        name: "flowTask",
        path: "/flowCenter/task/:category?",
        meta: {
          name: "审核"
        },
        component: () => import("@/views/flow/task")
      },
      {
        name: "groupTask",
        path: "/groupSubsidy/task",
        meta: {
          name: "审核"
        },
        component: () => import("@/views/flow/task")
      },
      // 已办
      {
        name: "flowInst",
        path: "/flowCenter/inst/:category?",
        meta: {
          name: "已办"
        },
        component: () => import("@/views/flow/done")
      },
      {
        name: "groupInst",
        path: "/groupSubsidy/inst",
        meta: {
          name: "已办"
        },
        component: () => import("@/views/flow/done")
      },
      // 有用
      {
        name: "applyDetail",
        path: "/flowCenter/applyDetail/:category?",
        meta: {
          name: "填报申请明细"
        },
        component: () => import("@/views/flow/applyDetaildone")
      },
      // 待阅和已阅
      {
        name: "flowRead",
        path: "/flowCenter/read/:category?",
        meta: {
          name: "待阅"
        },
        component: () => import("@/views/flow/read")
      },
      {
        name: "flowReadDone",
        path: "/flowCenter/readDone/:category?",
        meta: {
          name: "已阅"
        },
        component: () => import("@/views/flow/read")
      },
      {
        name: "groupRead",
        path: "/groupSubsidy/read",
        meta: {
          name: "待阅"
        },
        component: () => import("@/views/flow/read")
      },
      {
        // 企业通知专用的待阅链接
        name: "flowMessageRead",
        path: "/flowCenter/messageRead",
        meta: {
          name: "待阅"
        },
        component: () => import("@/views/flow/messageRead")
      },
      {
        name: "groupReadDone",
        path: "/groupSubsidy/readDone",
        meta: {
          name: "已阅"
        },
        component: () => import("@/views/flow/read")
      },
      {
        name: "flowStart",
        path: "/flowStart/:category?",
        meta: {
          name: "发起",
          keepAlive: false
        },
        component: () => import("@/views/flow/start.vue")
      },
      {
        name: "flowMyDelegate",
        path: "/flowCenter/myDelegate/:category?",
        meta: {
          name: "我转办的"
        },
        component: () => import("@/views/flow/myDelegate.vue")
      },
      {
        name: "groupMyDelegate",
        path: "/groupSubsidy/myDelegate",
        meta: {
          name: "我转办的"
        },
        component: () => import("@/views/flow/myDelegate.vue")
      },
      {
        name: "flowMyRead",
        path: "/flowCenter/myRead/:category?",
        meta: {
          name: "我传阅的"
        },
        component: () => import("@/views/flow/myRead.vue")
      },
      {
        name: "groupMyRead",
        path: "/groupSubsidy/myRead",
        meta: {
          name: "我传阅的"
        },
        component: () => import("@/views/flow/myRead.vue")
      }
    ]
  }
];
