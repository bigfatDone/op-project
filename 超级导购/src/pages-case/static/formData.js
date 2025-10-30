export default {
  id: '',
  coverImg: '', // 案例封面图
  caseName: '', // 案例名称
  remark: '', // 案例简介
  shareSpeech: '', // 分享话术
  panoramaUrl: '', // 720度全景图链接
  houseTypeStage: '', // 期数
  houseType: '', // 户型标识A-Z
  area: '', // 面积
  // 户型图
  houseTypeImageList: [
    // { id: '', name: '', suffix: '', size: '', path: '', sort: '' }
  ],
  // 彩平图
  colorFlatChartImageList: [],
  realImageList: [], // 实景图
  promotionImageList: [], // 品宣图
  video: null, // 视频
  // 其他附件
  attachmentList: [
    // { id: '', name: '', suffix: '', size: '', path: '', sort: '' }
  ],
  // 空间列表 结构见： addSpaceObj()
  localCaseSpaceCmdList: [],
  // 标签列表
  localFlagVoList: [
    // { id: '', flagName: '' }
  ],
  cityCode: '', // 城市code
  cityAddress: '', // 城市详情地址
  floorName: '', // 楼盘名称
  lng: '',
  lat: '',
  shareOrg: false, // 是否共享到本商场
  // 共享到门店
  shareShopList: [
    // { id: '', name: '' }
  ],
  // 关联客户
  // relatedCustomersList: [
  //   // { serviceId: '', name: '', tel: '' }
  // ],
  creatorId: '', // 创建人id 用于判断是否可以修改和删除

  sellingPoint: '',
  activityId: '',
  author: '',
  unitOrganization: '',
  headSculpture: ''
}
