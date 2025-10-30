// 返回后台的context path localhost:8088
// http://apigatewayuat.oppein.com/assp-portal-eureka
window.domainName = process.env.VUE_APP_EIP_DOMAIN;
window.ueditor = process.env.VUE_APP_UEDITOR;
window.apiageway = process.env.VUE_APP_API_GATEWAY;
window.context = {
  front: process.env.VUE_APP_ASSP_FRONT, //前端页面
  mobile: process.env.VUE_APP_ASSP_MOBILE, //手机端页面
  manage: process.env.VUE_APP_EIP_MANAGE, //管理端页面
  portal: window.apiageway + "/assp-portal-eureka",
  bpmRunTime: window.apiageway + "/assp-portal-eureka",
  bpmModel: window.apiageway + "/assp-portal-eureka",
  uc: window.apiageway + "/assp-portal-eureka",
  form: window.apiageway + "/assp-portal-eureka",
  ucenterapi: window.apiageway + "/ucenterapi",
  shopFlow: window.apiageway + "/assp-portal-eureka", //门店流程管理
  finexchange: window.apiageway + "/finexchange", //k3
  ssms: window.apiageway + "/assp-ssms", //建店
  oss: process.env.VUE_APP_OSS_PATH,
  mtdsApp: process.env.VUE_APP_MTDS_APP,
  infoFeedback: window.apiageway + "/comprehensive",
  filePreview: process.env.VUE_APP_PREVIRE_URL
};
