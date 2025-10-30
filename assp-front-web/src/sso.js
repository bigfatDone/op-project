// 返回后台的context path localhost:8088
window.domainName = process.env.VUE_APP_EIP_DOMAIN;
window.ueditor = process.env.VUE_APP_UEDITOR;
window.apiageway = process.env.VUE_APP_API_GATEWAY;
window.cdn = process.env.VUE_APP_CDN;
window.context = {
  apiageway: window.apiageway,
  front: process.env.VUE_APP_ASSP_FRONT, //前端页面
  manage: process.env.VUE_APP_EIP_MANAGE, //管理端页面
  portal: window.apiageway + "/assp-portal-eureka",
  bpmRunTime: window.apiageway + "/assp-portal-eureka",
  bpmModel: window.apiageway + "/assp-portal-eureka",
  oa: process.env.VUE_APP_OA_URL, //集团OA
  uc: window.apiageway + "/assp-portal-eureka",
  form: window.apiageway + "/assp-portal-eureka",
  cms: window.apiageway + "/cms",
  ucenterapi: window.apiageway + "/ucenterapi",
  shopFlow: window.apiageway + "/assp-portal-eureka", //门店流程管理
  finexchange: window.apiageway + "/finexchange", //k3
  ssms: window.apiageway + "/assp-ssms", //建店
  oss: process.env.VUE_APP_OSS_PATH,
  mtdsApp: process.env.VUE_APP_MTDS_APP,
  mtdsPc: process.env.VUE_APP_MTDS,
  filePreview: process.env.VUE_APP_PREVIRE_URL,
  order: window.apiageway + "/mtdsretailouter",
  mtdsretail: window.apiageway + "/mtdsretail",
  crm: window.apiageway + "/crmapi",
  infoFeedback: window.apiageway + "/comprehensive",
  consumerservice: window.apiageway + "/consumerservice",
  workOrder: process.env.VUE_APP_WORK_ORDER,
  mobile: process.env.VUE_APP_ASSP_MOBILE,
  collaborative: window.apiageway + "/collaborative",
  xrccOppein: window.apiageway + "/xrcc-oppein",
  fileViewPath: process.env.VUE_APP_FILEVIEW_PATH
};
