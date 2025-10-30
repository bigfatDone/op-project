const classifyList = [
  { name: "欧派营销第二事业部", code: "OP-CG0" },
  { name: "欧派营销第一事业部", code: "OP-YG0" },
  { name: "欧铂尼木门事业部", code: "OP-MM0" },
  // { name: "欧派卫浴事业部", code: "OP-WY0" },
  { name: "欧派工程事业部", code: "OP-GC0" },
  { name: "外贸事业部", code: "OP-WM1" },
  // { name: "奥维事业部", code: "OP-AW0" },
  { name: "欧派营销第三事业部", code: "OP-DJG1" },
  { name: "欧铂丽事业部", code: "OB-OBL1" },
  { name: "欧派软装事业部", code: "OP-RZ0" },
  { name: "欧铂尼事业部", code: "OP-OBN0" },
  { name: "意大利miform整体家居营销线", code: "OP-BNS0" },
  { name: "欧铂尼金属门窗事业部", code: "OP-JSMC0" },
  { name: "欧派装甲门事业部", code: "OP-ZJM0" }
];
export default {
  classifyList,
  allClassifyList: [
    {
      name: "全部",
      code:
        "OP-CG0,OP-YG0,OP-MM0,OP-GC0,OP-WM1,OP-DJG1,OB-OBL1,OP-RZ0,OP-OBN0,OP-BNS0,OP-JSMC0,OP-ZJM0,OP-WY0"
    }
  ].concat(classifyList),
  formatClassifyList: function (list) {
    let flag = false,
      flag1 = false;
    list.forEach(item => {
      if (item.code == "OP-CG0") {
        flag = true;
      } else if (item.code == "OP-WY0") {
        flag1 = true;
      }
    });
    if (flag && !flag1) {
      list.push({ name: "欧派卫浴事业部", code: "OP-WY0" });
    }
    return list;
  }
};
