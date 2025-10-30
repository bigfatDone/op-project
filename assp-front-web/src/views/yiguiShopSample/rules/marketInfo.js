export default {
  belongSalesType: [
    { required: true, message: "请选择经销商类型", trigger: "blur" }
  ],
  orgForbiddenTime: [
    { required: true, message: "请选择商场淘汰时间", trigger: "blur" }
  ],
  zhucehao: [
    {
      type: "string",
      max: 30,
      message: "最多只能输入30个字"
    }
  ],
  shanghumingcheng: [
    {
      type: "string",
      max: 30,
      message: "最多只能输入30个字"
    }
  ],
  shanghufadingdaibiaoren: [
    {
      type: "string",
      max: 30,
      message: "最多只能输入30个字"
    }
  ]
};
