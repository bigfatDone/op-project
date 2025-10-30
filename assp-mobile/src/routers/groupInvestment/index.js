module.exports = [
  {
    path: "/groupInvestment/index",
    name: "groupInvestment",
    component: () => import("@/views/groupInvestment/index.vue"),
    meta: {
      keepAlive: false
    },
    props: true
  },
  {
    path: "/groupInvestment/customerManagement",
    name: "groupInvestmentManagement",
    component: () => import("@/views/groupInvestment/customerManagement.vue"),
    meta: {
      keepAlive: true
    },
    props: true
  },
  {
    path: "/groupInvestment/addInvestmentCustment",
    name: "groupInvestmentAddInvestmentCustment",
    component: () => import("@/views/groupInvestment/investmentCustment.vue"),
    meta: {
      keepAlive: false
    },
    props: true
  },
  {
    path: "/groupInvestment/editInvestmentCustment",
    name: "groupInvestmentEditInvestmentCustment",
    component: () => import("@/views/groupInvestment/investmentCustment.vue"),
    meta: {
      keepAlive: false
    },
    props: true
  },
  {
    path: "/groupInvestment/fiiloutCredential",
    name: "groupInvestmentFiiloutCredential",
    component: () => import("@/views/groupInvestment/fiiloutCredential.vue"),
    meta: {
      noAuth: true,
      keepAlive: false
    },
    props: true
  },
  {
    path: "/groupInvestment/fiiloutJoinMaterials",
    name: "groupInvestmentFiiloutJoinMaterials",
    component: () => import("@/views/groupInvestment/fiiloutJoinMaterials.vue"),
    meta: {
      noAuth: true,
      keepAlive: false
    },
    props: true
  },
  {
    path: "/groupInvestment/outerLogin",
    name: "groupInvestmentOuterLogin",
    component: () => import("@/views/groupInvestment/outerLogin.vue"),
    meta: {
      noAuth: true,
      keepAlive: false
    },
    props: true
  },
  {
    path: "/groupInvestment/agreementDetail",
    name: "groupInvestmentAgreementDetail",
    component: () => import("@/views/groupInvestment/agreementDetail.vue"),
    meta: {
      keepAlive: false
    },
    props: true
  },
  {
    path: "/groupInvestment/dealerExitManage",
    name: "groupInvestmentDealerExitManage",
    component: () => import("@/views/groupInvestment/dealerExitManage.vue"),
    meta: {
      keepAlive: false
    },
    props: true
  },
  {
    path: "/groupInvestment/dealerExitProcess",
    name: "groupInvestmentDealerExitProcess",
    component: () => import("@/views/groupInvestment/dealerExitProcess.vue"),
    meta: {
      keepAlive: false
    },
    props: true
  },
  {
    path: "/groupInvestment/dealerExitRecord",
    name: "groupInvestmentDealerExitRecord",
    component: () => import("@/views/groupInvestment/dealerExitRecord.vue"),
    meta: {
      keepAlive: false
    },
    props: true
  },
  {
    name: "groupInvestmentPdfPreview",
    path: "/groupInvestment/pdfPreview",
    meta: {
      noAuth: true,
      keepAlive: false
    },
    component: () =>
      import("@/views/groupInvestment/pdfPreview.vue")
  }
];
