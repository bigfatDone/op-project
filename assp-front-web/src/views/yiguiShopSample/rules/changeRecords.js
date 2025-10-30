export default {
  changeType: [{ required: true, message: "请选择整改类型", trigger: "blur" }],
  changeMode: [{ required: true, message: "请选择整改模式", trigger: "blur" }],
  changeDate: [{ required: true, message: "请选择整改年月", trigger: "blur" }],
  floorNum: [
    {
      type: "integer",
      required: true,
      message: "限输入整数",
      trigger: "blur",
      max: 100,
      transform: Number
    },
    {
      required: true,
      message: "请输入店面楼层数",
      trigger: "blur"
    }
  ],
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
      message: "限输入非负整数",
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
  partArea: [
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
  rectificationPeriodId: [
    { required: true, message: "请选择目标整改期限", trigger: "blur" }
  ]
};
