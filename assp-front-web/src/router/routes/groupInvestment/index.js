import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 集团招商管理
  {
    name: "groupInvestment",
    path: "/groupInvestment",
    component: emptyTemplate,
    meta: {
      name: "集团招商管理"
    },
    children: [
      {
        name: "groupInvestmentCustomerReport",
        path: "/groupInvestment/customerReport",
        meta: {
          name: "客户报备管理"
        },
        component: emptyTemplate,
        children: [
          {
            name: "groupInvestmentRegisterCustomerList",
            path: "/groupInvestment/registerCustomerList",
            meta: {
              name: "登记客户列表"
            },
            component: () =>
              import("@/views/groupInvestment/registerCustomerList.vue")
          },
          {
            name: "groupInvestmentAddRegisterCustomer",
            path: "/groupInvestment/addRegisterCustomer",
            meta: {
              name: "新增登记客户"
            },
            component: () =>
              import("@/views/groupInvestment/addRegisterCustomer.vue")
          },
          {
            name: "groupInvestmentViewRegisterCustomer",
            path: "/groupInvestment/viewRegisterCustomer",
            meta: {
              name: "查看登记客户"
            },
            component: () =>
              import("@/views/groupInvestment/addRegisterCustomer.vue")
          }
        ]
      },
      {
        name: "groupInvestmentIntentionCustomerManage",
        path: "/groupInvestment/intentionCustomerManage",
        meta: {
          name: "意向客户管理",
          keepAlive: true
        },
        component: () =>
          import("@/views/groupInvestment/intentionCustomerManage.vue")
      },
      {
        name: "groupInvestmentCustomerFeeList",
        path: "/groupInvestment/customerFeeList",
        meta: {
          name: "客户费用明细"
        },
        component: () => import("@/views/groupInvestment/customerFeeList.vue")
      },
      {
        name: "groupInvestmentAddInvestmentCustomer",
        path: "/groupInvestment/addInvestmentCustomer",
        meta: {
          name: "新增意向客户"
        },
        component: () =>
          import("@/views/groupInvestment/addInvestmentCustomer.vue")
      },
      {
        name: "groupInvestmentEditInvestmentCustomer",
        path: "/groupInvestment/editInvestmentCustomer",
        meta: {
          name: "编辑意向客户",
          keepAlive: false
        },
        query: {
          clear: true
        },
        component: () =>
          import("@/views/groupInvestment/addInvestmentCustomer.vue")
      },
      {
        name: "groupInvestmentViewInvestmentCustomer",
        path: "/groupInvestment/viewInvestmentCustomer",
        meta: {
          name: "查看意向客户",
          keepAlive: false
        },
        query: {
          clear: true
        },
        component: () =>
          import("@/views/groupInvestment/addInvestmentCustomer.vue")
      },
      {
        name: "groupInvestmentDataCollectionDetail",
        path: "/groupInvestment/dataCollectionDetail",
        meta: {
          name: "资料收集详情"
        },
        component: () =>
          import("@/views/groupInvestment/dataCollectionDetail.vue")
      },
      {
        name: "groupInvestmentCustomerFollowList",
        path: "/groupInvestment/customerFollowList",
        meta: {
          name: "客户跟进明细"
        },
        component: () =>
          import("@/views/groupInvestment/customerFollowList.vue")
      },
      {
        name: "groupInvestmentViewCustomerFollowList",
        path: "/groupInvestment/viewCustomerFollowList",
        meta: {
          name: "查看客户信息"
        },
        component: () =>
          import("@/views/groupInvestment/addInvestmentCustomer.vue")
      },
      {
        name: "groupInvestmentAreaAssignManage",
        path: "/groupInvestment/areaAssignManage",
        meta: {
          name: "区域分配配置"
        },
        component: () => import("@/views/groupInvestment/areaAssignManage.vue")
      },
      {
        name: "groupInvestmentAddAreaAssign",
        path: "/groupInvestment/addAreaAssign",
        meta: {
          name: "新增区域分配配置"
        },
        component: () => import("@/views/groupInvestment/addAreaAssign.vue")
      },
      {
        name: "groupInvestmentEditAreaAssign",
        path: "/groupInvestment/editAreaAssign",
        meta: {
          name: "编辑区域分配配置"
        },
        component: () => import("@/views/groupInvestment/addAreaAssign.vue")
      },
      {
        name: "groupInvestmentApplyDetaildone",
        path: "/groupInvestment/applyDetaildone",
        meta: {
          name: "流程详情"
        },
        component: () => import("@/views/flow/applyDetaildone")
      },
      {
        name: "groupInvestmentCustomerManage",
        path: "/groupInvestment/customerManage",
        meta: {
          name: "客户管理"
        },
        component: () => import("@/views/groupInvestment/customerManage.vue")
      },
      {
        name: "groupInvestmentCustomerManageMall",
        path: "/groupInvestment/customerManageMall",
        meta: {
          name: "加盟记录"
        },
        component: () =>
          import("@/views/groupInvestment/customerManageMall.vue")
      },
      {
        name: "groupInvestmentFranchiseAgreement",
        path: "/groupInvestment/franchiseAgreement",
        meta: {
          name: "加盟协议"
        },
        component: () =>
          import("@/views/groupInvestment/components/SignatureFileMall.vue")
      },
      {
        name: "groupInvestmentCustomerFeeListMall",
        path: "/groupInvestment/customerFeeListMall",
        meta: {
          name: "费用信息"
        },
        component: () =>
          import("@/views/groupInvestment/customerFeeListMall.vue")
      },
      {
        name: "groupInvestmentCustomerDetail",
        path: "/groupInvestment/customerDetail",
        meta: {
          name: "客户管理详情"
        },
        component: () => import("@/views/groupInvestment/customerDetail.vue")
      },
      {
        name: "groupInvestmentCreateMarket",
        path: "/groupInvestment/createMarket",
        meta: {
          name: "招商创建商场"
        },
        component: () => import("@/views/groupInvestment/createMarket.vue")
      },
      {
        name: "groupInvestmentProcessApplyManage",
        path: "/groupInvestment/processApplyManage",
        meta: {
          name: "流程申请明细"
        },
        component: () =>
          import("@/views/groupInvestment/processApplyManage.vue")
      },
      {
        name: "groupInvestmentPdfPreview",
        path: "/groupInvestment/pdfPreview",
        meta: {
          name: "流程审核页面",
          single: true,
          noAuth: true,
          appCode: "ASSP",
          subAppCode: "ASSPPC001"
        },
        component: () => import("@/views/groupInvestment/pdfPreview.vue")
      },
      {
        name: "groupInvestmentExitProcessList",
        path: "/groupInvestment/ExitProcessList",
        meta: {
          name: "经销商退出申请管理"
        },
        component: () => import("@/views/groupInvestment/ExitProcessList.vue")
      },
      {
        name: "groupInvestmentExitProcessDealer",
        path: "/groupInvestment/ExitProcessDealer",
        meta: {
          name: "我的申请记录"
        },
        component: () =>
          import("@/views/groupInvestment/ExitProcessMallList.vue")
      },
      {
        name: "groupInvestmentMallRightList",
        path: "/groupInvestment/MallRightList",
        meta: {
          name: "经营权列表"
        },
        component: () =>
          import("@/views/groupInvestment/components/SelectMallRight.vue")
      },
      {
        name: "groupInvestmentConfigManage",
        path: "/groupInvestment/configManage",
        meta: {
          name: "配置管理"
        },
        component: emptyTemplate,
        children: [
          {
            name: "groupInvestmentFormConfig",
            path: "/groupInvestment/formConfig",
            meta: {
              name: "表单配置"
            },
            component: () => import("@/views/groupInvestment/formConfig.vue")
          },
          {
            name: "groupInvestmentEditFormConfig",
            path: "/groupInvestment/editFormConfig",
            meta: {
              name: "编辑表单配置"
            },
            component: () =>
              import("@/views/groupInvestment/fieldsPermission.vue")
          },
          {
            name: "groupInvestmentViewFormConfig",
            path: "/groupInvestment/viewFormConfig",
            meta: {
              name: "查看表单配置"
            },
            component: () =>
              import("@/views/groupInvestment/fieldsPermission.vue")
          }
        ]
      }
    ]
  }
];
