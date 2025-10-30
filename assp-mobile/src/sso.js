// 返回后台的context path localhost:8088
window.domainName = process.env.VUE_APP_EIP_DOMAIN;
window.ueditor = process.env.VUE_APP_UEDITOR;
window.apiageway = process.env.VUE_APP_API_GATEWAY;
window.context = {
  portal: window.apiageway + "/assp-portal-eureka",
  bpmRunTime: window.apiageway + "/assp-portal-eureka",
  bpmModel: window.apiageway + "/assp-portal-eureka",
  uc: window.apiageway + "/assp-portal-eureka",
  form: window.apiageway + "/assp-portal-eureka",
  ucenterapi: window.apiageway + "/ucenterapi",
  apiageway: window.apiageway,
  shopFlow: window.apiageway + "/assp-portal-eureka", //门店流程管理
  finexchange: window.apiageway + "/finexchange", //k3
  oss: process.env.VUE_APP_OSS_PATH,
  fileview: process.env.VUE_APP_FILEVIEW_PATH,
  mtdsApp: process.env.VUE_APP_MTDS_APP,
  ssms: window.apiageway + "/assp-ssms",
  order: window.apiageway + "/mtdsretailouter",
  crm: window.apiageway + "/crmapi",
  ConsumerService: window.apiageway + "/consumerservice",
  consumerservice: window.apiageway + "/consumerservice",
  loginPath: process.env.VUE_APP_LOGIN_PATH,
  mscs: process.env.VUE_APP_MSCS_URL,
  mtdsretail: window.apiageway + "/mtdsretail",
  collaborative: window.apiageway + "/collaborative"
};
