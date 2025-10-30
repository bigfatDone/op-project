export const EventTrackingOption = {
  actionCode: '',
  behaviorId: '',
  actionTime: new Date().valueOf(),
  actionInfo: {},
  apiInfo: {},
  appid: '',
  belongUserId: '',
  channel: '',
  customerId: '',
  identityId: '',
  moduleId: '',
  moduleTitle: '',
  page: '',
  pagePre: '',
  platform: '',
  projectId: '',
  referrerId: '',
  scene: '',
  mtdsId: '',
  mtdsUserId: '',
  appCode: '',
  subAppCode: '',
  opCollectId: ''
}

/**
 * @description 行为code
 * 1001	打开程序
 * 1002	离开程序
 * 1003	授权
 * 1004	登录
 * 1005	注册
 * 1006	报名
 * 1007	购买
 * 1008	建档
 * 1009	跳转页面
 * 1017	商品展现
 * 1018	商品打开
 * 1019	加入购物车
 * 1020	提交订单
 * 1021	退单
 * 1022	搜索
 * 1023	案例展现
 * 1024	案例打开
 * 1025	分享
 * 1026 图文打开
 * 1027 页面浏览
 * 1028 离开页面
 * 1029 元素点击
 * */
export const ACTION_CODE =  {
  BI_VIEW: 1001,
  BI_OPEN_MP: 1002,
  BI_AUTH: 1003,
  BI_LOGIN: 1004,
  BI_REGISTER: 1005,
  BI_APPLY: 1006,
  BI_PURCHASE: 1007,
  BI_ARCHIVING: 1008,
  BI_NAVIGATION: 1009,
  BI_GOODS_SHOW: 1017,
  BI_GOODS_OPEN: 1018,
  BI_SHOPPING_CART: 1019,
  BI_SUBMIT_ORDER: 1020,
  BI_REFUND: 1021,
  BI_SEARCH: 1022,
  BI_CASE_SHOW: 1023,
  BI_CASE_OPEN: 1024,
  BI_SHARE: 1025,
  BI_IMAGE_TEXT_VIEW: 1026,
  BI_PAGE_VIEW: 1027,
  BI_PAGE_LEAVE: 1028,
  BI_CLICK: 1029
}
