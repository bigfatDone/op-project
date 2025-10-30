export default {
  customProduct: [
    { required: true, message: "请选择定制品or标准品", trigger: "change" }
  ],
  bigChannel: [{ required: true, message: "请选择大渠道", trigger: "change" }],
  midChannel: [{ required: true, message: "请选择中渠道", trigger: "change" }],
  serviceOrderNo: [
    { required: true, message: "请填写服务单号", trigger: "blur" }
  ],
  customerName: [
    { required: true, message: "请填写客户姓名", trigger: "blur" }
  ],
  customerMobile: [
    { required: true, message: "请填写客户电话", trigger: "blur" }
  ],
  customerRegion: [
    { required: true, message: "请选择省市区", trigger: "blur" }
  ],
  customerAddress: [
    { required: true, message: "请填写详细地址", trigger: "blur" }
  ],
  expectTime: [
    {
      required: true,
      message: "请选择期望联系时间段",
      trigger: "blur"
    }
  ],
  goodsCategory: [
    {
      required: true,
      message: "请填写产品分类",
      trigger: "blur"
    }
  ],
  productName: [
    {
      required: true,
      message: "请填写产品名称",
      trigger: "blur"
    }
  ],
  orderType: [{ required: true, message: "请选择反馈类型", trigger: "blur" }],
  otherCategory: [
    { required: true, message: "请选择其他品类", trigger: "blur" }
  ],
  label: [{ required: true, message: "请选择服务问题标签", trigger: "blur" }],

  description: [{ required: true, message: "请填问题描述", trigger: "blur" }],
  marketDescription: [
    { required: true, message: "请填写商场判定问题", trigger: "blur" }
  ],
  orderAttachmentImgList: [
    { required: true, message: "请上传照片或视频", trigger: "blur" }
  ],
  questionType: [
    { required: true, message: "请选择问题类型", trigger: "blur" }
  ],
  hasLeaveOrder: [
    {
      required: true,
      message: "请选择是否下遗留单",
      trigger: "blur"
    }
  ],
  productModel: [
    { required: true, message: "请选择产品型号", trigger: "blur" }
  ],
  inWarranty: [{ required: true, message: "请选择是否过保", trigger: "blur" }],
  serviceType: [
    { required: true, message: "请选择服务类型", trigger: "change" }
  ],
  maintenanceCost: [
    { required: true, message: "请输入维修费用", trigger: "blur" }
  ],
  groupJudgeInWarranty: [
    { required: true, message: "请选择集团是否过保", trigger: "change" }
  ],
  orgName: [{ required: true, message: "请选择商场", trigger: "change" }],
  belongMarketClassifyName: [
    { required: true, message: "请选择所属事业线", trigger: "change" }
  ]
};
