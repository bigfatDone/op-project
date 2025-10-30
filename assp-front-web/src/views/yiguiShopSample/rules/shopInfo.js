export default {
  marketName: [{ required: true, message: "请输入卖场名称", trigger: "blur" }],
  belongSalesType: [
    { required: true, message: "请选择经销商类型", trigger: "blur" }
  ],
  floorNum: [
    { required: true, message: "请输入楼层数", trigger: "blur" },
    {
      type: "integer",
      required: true,
      message: "限输入整数",
      trigger: "blur",
      max: 100,
      transform: Number
    }
  ],
  shopChannelTypeCode: [
    { required: true, message: "请选择渠道类型", trigger: "blur" }
  ],
  shopType: [{ required: true, message: "请选择店面类型", trigger: "blur" }],
  shopChannelCode: [
    { required: true, message: "请选择店面渠道", trigger: "blur" }
  ],
  shopLocationCode: [
    { required: true, message: "请选择店面位置", trigger: "blur" }
  ],
  productCategoryCode: [
    { required: true, message: "请选择产品类别", trigger: "blur" }
  ],
  customerNatureCode: [
    { required: true, message: "请选择客户性质", trigger: "blur" }
  ],
  shopLayoutCode: [
    { required: true, message: "请选择卖场布局", trigger: "blur" }
  ],
  marketType: [{ required: true, message: "请选择卖场类型", trigger: "blur" }],
  oneArea: [
    { required: true, message: "请输入面积", trigger: "blur" },
    {
      type: "integer",
      min: 0,
      max: 999999999,
      required: true,
      message: "限输入非负整数，且最多只能9位数",
      trigger: "blur",
      transform: Number
    }
  ],
  twoArea: [
    { required: true, message: "请输入面积", trigger: "blur" },
    {
      type: "integer",
      min: 0,
      max: 999999999,
      required: true,
      message: "限输入非负整数，且最多只能9位数",
      trigger: "blur",
      transform: Number
    }
  ],
  moreArea: [
    { required: true, message: "请输入面积", trigger: "blur" },
    {
      type: "integer",
      min: 0,
      max: 999999999,
      required: true,
      message: "限输入非负整数，且最多只能9位数",
      trigger: "blur",
      transform: Number
    }
  ],
  doorsArea: [
    { required: true, message: "请输入面积", trigger: "blur" },
    {
      type: "integer",
      min: 0,
      max: 999999999,
      required: true,
      message: "限输入非负整数，且最多只能9位数",
      trigger: "blur",
      transform: Number
    }
  ],
  homeAccessoryArea: [
    { required: true, message: "请输入面积", trigger: "blur" },
    {
      type: "integer",
      min: 0,
      max: 999999999,
      required: true,
      message: "限输入非负整数，且最多只能9位数",
      trigger: "blur",
      transform: Number
    }
  ],
  wardrobeArea: [
    { required: true, message: "请输入面积", trigger: "blur" },
    {
      type: "integer",
      min: 0,
      max: 999999999,
      required: true,
      message: "限输入非负整数，且最多只能9位数",
      trigger: "blur",
      transform: Number
    }
  ],
  cupboardArea: [
    { required: true, message: "请输入面积", trigger: "blur" },
    {
      type: "integer",
      min: 0,
      max: 999999999,
      required: true,
      message: "限输入非负整数，且最多只能9位数",
      trigger: "blur",
      transform: Number
    }
  ],
  keeperTel: [
    {
      validator: function(rule, value, callback) {
        if (
          /^1[34578]\d{9}$/.test(value) === false &&
          value !== "" &&
          value !== null
        ) {
          callback(new Error("请输入正确的手机号"));
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ]
};
