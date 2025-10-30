import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 经销商会议管理
  {
    name: "distributorConferenceManagement",
    path: "/distributorConferenceManagement",
    meta: {
      name: "经销商会议管理"
    },
    component: emptyTemplate,
    children: [
      {
        name: "conferenceManagement",
        path: "/conferenceManagement",
        meta: {
          name: "会议管理",
          keepAlive: true
        },
        component: () =>
          import("@/views/distributorConference/conferenceManagement.vue")
      },
      {
        name: "addConference",
        path: "/addConference",
        meta: {
          name: "会议信息"
        },
        component: () =>
          import("@/views/distributorConference/addConference.vue")
      },
      {
        name: "conferreenManagement",
        path: "/conferreenManagement",
        meta: {
          name: "会议人员管理",
          keepAlive: true
        },
        component: () =>
          import("@/views/distributorConference/conferreenManagement.vue")
      }
    ]
  }
];
