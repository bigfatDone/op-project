import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  {
    path: "/infoFeedbackManage",
    name: "infoFeedbackManage",
    component: emptyTemplate,
    meta: {
      name: "信息反馈管理",
      appCode: "ASSP",
      subAppCode: "ASSPPC001"
    },
    children: [
      {
        path: "/infoManage",
        name: "infoManage",
        component: emptyTemplate,
        meta: {
          name: "信息管理",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        },
        children: [
          {
            path: "/infoParameterLibraryConfig",
            name: "infoParameterLibraryConfig",
            component: () =>
              import(
                "@/views/infoFeedbackManage/infoManage/infoParameterLibraryConfig"
              ),
            meta: {
              name: "信息参数库配置",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          },
          {
            path: "/createInfoParameterLibrary",
            name: "createInfoParameterLibrary",
            component: () =>
              import(
                "@/views/infoFeedbackManage/infoManage/editInfoParameterLibrary"
              ),
            meta: {
              name: "创建信息参数库",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/infoTemplateConfig",
            name: "infoTemplateConfig",
            component: () =>
              import(
                "@/views/infoFeedbackManage/infoManage/infoTemplateConfig"
              ),
            meta: {
              name: "信息模板配置",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          },
          {
            path: "/createInfoTemplate",
            name: "createInfoTemplate",
            component: () =>
              import("@/views/infoFeedbackManage/infoManage/editInfoTemplate"),
            meta: {
              name: "创建信息模板",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/editInfoTemplate",
            name: "editInfoTemplate",
            component: () =>
              import("@/views/infoFeedbackManage/infoManage/editInfoTemplate"),
            meta: {
              name: "编辑信息模板",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/infoDelivery",
            name: "infoDelivery",
            component: () =>
              import("@/views/infoFeedbackManage/infoManage/infoDelivery"),
            meta: {
              name: "信息发布",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          },
          {
            path: "/handleInfoDeliver/create",
            name: "createInfoDelivery",
            component: () =>
              import("@/views/infoFeedbackManage/infoManage/editInfoDelivery"),
            meta: {
              name: "创建信息",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/handleInfoDeliver/edit",
            name: "editInfoDelivery",
            component: () =>
              import("@/views/infoFeedbackManage/infoManage/editInfoDelivery"),
            meta: {
              name: "编辑信息",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/handleInfoDeliver/view",
            name: "viewInfoDelivery",
            component: () =>
              import("@/views/infoFeedbackManage/infoManage/editInfoDelivery"),
            meta: {
              name: "查看信息",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/handleInfoDeliver/:action?",
            name: "handleInfoDeliver",
            component: () =>
              import("@/views/infoFeedbackManage/infoManage/editInfoDelivery"),
            meta: {
              name: "处理信息",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/infoDetails/:type?",
            name: "infoDetails",
            props: true,
            component: () =>
              import("@/views/infoFeedbackManage/infoManage/infoDetails"),
            meta: {
              name: "信息明细",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          },
          {
            path: "/viewInfoDetails",
            name: "viewInfoDetails",
            component: () =>
              import("@/views/infoFeedbackManage/infoManage/viewInfoDetails"),
            meta: {
              name: "信息详情",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/infoDataReport",
            name: "infoDataReport",
            component: () =>
              import("@/views/infoFeedbackManage/infoManage/infoDataReport"),
            meta: {
              name: "信息数据报表",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          }
        ]
      },
      {
        path: "/activeManage",
        name: "activeManage",
        component: emptyTemplate,
        meta: {
          name: "活动管理",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        },
        children: [
          {
            path: "/activeDelivery",
            name: "activeDelivery",
            component: () =>
              import("@/views/infoFeedbackManage/activeManage/activeDelivery"),
            meta: {
              name: "活动发布",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          },
          {
            path: "/createActiveDelivery",
            name: "createActiveDelivery",
            component: () =>
              import(
                "@/views/infoFeedbackManage/activeManage/createActiveDelivery"
              ),
            meta: {
              name: "活动发布",
              appCode: "ASSP",
              subAppCode: "ASSPPC001"
            }
          },
          {
            path: "/activeApplyDetails",
            name: "activeApplyDetails",
            component: () =>
              import("@/views/infoFeedbackManage/activeManage/activeApplyList"),
            meta: {
              name: "活动申请明细",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          },
          {
            path: "/activeApplyDetail",
            name: "activeApplyDetail",
            component: () =>
              import(
                "@/views/infoFeedbackManage/activeManage/activeApplyDetail"
              ),
            meta: {
              name: "活动申请明细详情",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          },
          {
            path: "/activeDataReport",
            name: "activeDataReport",
            component: () =>
              import(
                "@/views/infoFeedbackManage/activeManage/activeDataReport"
              ),
            meta: {
              name: "活动数据报表",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          }
        ]
      },
      {
        path: "/dataManage",
        name: "dataManage",
        component: emptyTemplate,
        meta: {
          name: "数据管理",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        },
        children: [
          {
            path: "/dataReport",
            name: "dataReport",
            component: () =>
              import("@/views/infoFeedbackManage/dataManage/dataReport"),
            meta: {
              name: "数据报表",
              appCode: "ASSP",
              subAppCode: "ASSPPC001",
              keepAlive: true
            }
          }
        ]
      },
      {
        path: "/notifyLetter",
        name: "notifyLetter",
        component: () =>
          import("@/views/infoFeedbackManage/infoManage/infoDetails"),
        meta: {
          name: "函告通知",
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        }
      }
    ]
  }
];
