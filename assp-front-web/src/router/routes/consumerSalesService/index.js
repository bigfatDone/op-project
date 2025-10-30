import emptyTemplate from "@/views/emptyTemplate.vue";
export default [
  // 消费者售服
  {
    name: "consumerSalesService",
    path: "/consumerSalesService",
    component: emptyTemplate,
    meta: {
      name: "消费者统一售服平台"
    },
    children: [
      {
        name: "consumerSalesServiceListAll",
        path: "/consumerSalesServiceList/all",
        meta: {
          name: "全部售服单",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () => import("@/views/consumerSalesService/all.vue")
      },
      {
        name: "consumerSalesServiceListReplyTimeOut",
        path: "/consumerSalesServiceList/replyTimeOut",
        meta: {
          name: "未及时回复",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/consumerSalesServiceList.vue")
      },
      {
        name: "consumerSalesServiceListDealTimeOut",
        path: "/consumerSalesServiceList/dealTimeOut",
        meta: {
          name: "未及时解决",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/consumerSalesServiceList.vue")
      },
      {
        name: "consumerSalesServiceListEscalation",
        path: "/consumerSalesServiceList/escalation",
        meta: {
          name: "已升级",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/consumerSalesServiceList.vue")
      },
      {
        name: "consumerSalesServiceListNoReply",
        path: "/consumerSalesServiceList/noReply",
        meta: {
          name: "未回复",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/consumerSalesServiceList.vue")
      },
      {
        name: "consumerSalesServiceListReplied",
        path: "/consumerSalesServiceList/replied",
        meta: {
          name: "未解决",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/consumerSalesServiceList.vue")
      },
      {
        name: "consumerSalesServiceListEvaluated",
        path: "/consumerSalesServiceList/evaluated",
        meta: {
          name: "待评价",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/consumerSalesServiceList.vue")
      },
      {
        name: "consumerSalesServiceListFinished",
        path: "/consumerSalesServiceList/finished",
        meta: {
          name: "已完结",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/consumerSalesServiceList.vue")
      },
      {
        name: "consumerSalesServiceListCanceled",
        path: "/consumerSalesServiceList/canceled",
        meta: {
          name: "已取消",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/consumerSalesServiceList.vue")
      },
      {
        name: "consumerSalesServiceWarrantyCard",
        path: "/consumerSalesService/warrantyCard",
        meta: {
          name: "保修卡查询",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () => import("@/views/consumerSalesService/warrantyCard.vue")
      },
      {
        name: "consumerSalesServiceStart",
        path: "/consumerSalesServiceStart",
        meta: {
          name: "发起售服单",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/consumerSalesServiceStart.vue")
      },
      {
        name: "consumerSalesServiceDetails",
        path: "/consumerSalesServiceDetails/:id",
        meta: {
          name: "售服单详情",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/consumerSalesServiceDetails.vue")
      },
      {
        name: "400SalesServiceDetails",
        path: "/400SalesServiceDetails/:id",
        meta: {
          name: "客户安装/售后记录400",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import(
            "@/views/consumerSalesService/consumerSalesServiceDetails400.vue"
          )
      },
      {
        name: "consumerSalesServiceStatistics",
        path: "/consumerSalesServiceStatistics",
        meta: {
          name: "售服单量统计",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import(
            "@/views/consumerSalesService/consumerSalesServiceStatistics.vue"
          )
      },
      {
        name: "installRecord",
        path: "/installRecord",
        meta: {
          keepAlive: true,
          name: "安装打卡查询",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/installRecord.vue")
      },
      {
        name: "outsideInstall",
        path: "/outsideInstall",
        meta: {
          name: "外部安装管理",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/outsideInstall.vue")
      },
      {
        name: "installForm",
        path: "/consumerSalesService/installForm/:serviceId",
        meta: {
          name: "审核",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import(
            "@/views/consumerSalesService/installService/installDetail.vue"
          )
      },
      {
        name: "installDetail",
        path: "/consumerSalesService/installDetail/:serviceId",
        meta: {
          name: "申请安装单查看",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import(
            "@/views/consumerSalesService/installService/installDetail.vue"
          )
      },
      {
        name: "installApply",
        path: "/consumerSalesService/installApply",
        meta: {
          name: "申请第三方服务",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/installService/installForm.vue")
      },
      {
        name: "installApplyDq",
        path: "/consumerSalesService/installApplyDq",
        meta: {
          name: "电器报装/报修",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import(
            "@/views/consumerSalesService/installService/installFormDq.vue"
          )
      },
      {
        name: "installProductDetails",
        path: "/consumerSalesService/installProductDetails",
        meta: {
          name: "安装产品明细",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/installProductDetails.vue")
      },
      {
        name: "integralRecord",
        path: "/integralRecord",
        meta: {
          name: "安装积分查询",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/integralRecord.vue")
      },
      {
        name: "evaluateInstall",
        path: "/evaluateInstall",
        meta: {
          name: "查询评价结果",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/evaluateInstall.vue")
      },
      {
        name: "taskManage",
        path: "/consumerSalesService/taskManage",
        meta: {
          name: "内务任务管理",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () => import("@/views/consumerSalesService/taskManage.vue")
      },
      {
        name: "consumerSalesServiceWarrantyCard",
        path: "/consumerSalesService/warrantyCard",
        meta: {
          name: "保修卡查询",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () => import("@/views/consumerSalesService/warrantyCard.vue")
      },
      {
        name: "consumerSalesServiceContentMenage",
        path: "/consumerSalesService/contentMenage",
        meta: {
          name: "内容管理",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/contentMenage.vue")
      },
      {
        name: "consumerSalesServiceContentCreate",
        path: "/consumerSalesService/ContentCreate",
        meta: {
          name: "创建内容",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/contentDetails.vue")
      },
      {
        name: "consumerSalesServiceContentEdit",
        path: "/consumerSalesService/ContentEdit",
        meta: {
          name: "编辑内容",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/contentDetails.vue")
      },
      {
        name: "consumerSalesSetCategory",
        path: "/consumerSalesService/setCategory",
        meta: {
          name: "栏目分类",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () => import("@/views/consumerSalesService/setCategory.vue")
      },
      {
        name: "consumerSalesSetCategory",
        path: "/consumerSalesService/setCategory",
        meta: {
          name: "栏目分类",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () => import("@/views/consumerSalesService/setCategory.vue")
      },
      {
        name: "consumerSalesLogPage",
        path: "/consumerSalesService/logPage",
        meta: {
          name: "单据同步日志",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () => import("@/views/consumerSalesService/voucherLog.vue")
      },
      {
        name: "consumerSalesAccessLogPage",
        path: "/consumerSalesService/accessLogPage",
        meta: {
          name: "单据同步日志",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () => import("@/views/consumerSalesService/voucherLog.vue")
      },
      {
        name: "consumerSalesVoucherLogDetails",
        path: "/consumerSalesService/voucherLogDetails",
        meta: {
          name: "单据同步日志详情",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/voucherLogDetails.vue")
      },
      {
        name: "consumerSalesProductionBrandMenage",
        path: "/consumerSalesService/productionBrandMenage",
        meta: {
          name: "产品品牌管理",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/productionBrandMenage.vue")
      },
      {
        name: "consumerSalesServiceProviderFile",
        path: "/consumerSalesService/serviceProviderFile",
        meta: {
          name: "外部服务商档案",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/serviceProviderFile.vue")
      },
      {
        name: "businessConfig",
        path: "/consumerSalesService/businessConfig",
        meta: {
          name: "业务配置",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/businessConfig.vue")
      },
      {
        name: "accountSearch",
        path: "/consumerSalesService/accountSearch",
        meta: {
          name: "安装/维修结算查询",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/accountSearch.vue")
      },
      {
        name: "goodsFaultSearch",
        path: "/consumerSalesService/goodsFaultSearch",
        meta: {
          name: "外部服务商商品/故障查询",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/goodsFaultSearch.vue")
      },
      {
        name: "faultSearch",
        path: "/consumerSalesService/faultSearch",
        meta: {
          name: "外部服务商故障查询",
          appCode: "ASCS",
          subAppCode: "ASCSPC001",
          single: true
        },
        component: () =>
          import("@/views/consumerSalesService/goodsFaultSearch.vue")
      },
      {
        name: "kitchenRepair",
        path: "/consumerSalesService/kitchenRepair",
        meta: {
          name: "厨电报装/报修",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/kitchenRepair.vue")
      },
      {
        name: "collaborativeOrder",
        path: "/consumerSalesService/collaborativeOrder",
        meta: {
          name: "服务协同订单",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/collaborativeOrder.vue")
      },
      {
        name: "toCollaborativeOrderDetail",
        path: "/consumerSalesService/toCollaborativeOrderDetail",
        meta: {
          name: "服务协同订单详情",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/collaborativeOrderDetail.vue")
      },
      {
        name: "collaborativeOrderEdit",
        path: "/consumerSalesService/collaborativeOrderEdit",
        meta: {
          name: "编辑协同单",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/collaborativeOrderDetail.vue")
      },
      {
        name: "collaborativeOrderAdminEdit",
        path: "/consumerSalesService/collaborativeOrderAdminEdit",
        meta: {
          name: "超管编辑协同单",
          appCode: "ASCS",
          subAppCode: "ASCSPC001"
        },
        component: () =>
          import("@/views/consumerSalesService/collaborativeOrderDetail.vue")
      }
    ]
  }
];
// voucherLog
