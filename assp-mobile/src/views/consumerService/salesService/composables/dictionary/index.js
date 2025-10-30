export const allServiceTypes = [
  { value: "维修服务", key: "MAINTENANCE_SERVICE", type: "SERVICE" },
  { value: "检测服务", key: "CHECK_SERVICE", type: "SERVICE" },
  { value: "检修服务", key: "OVERHAUL_SERVICE", type: "SERVICE" },
  { value: "拆旧服务", key: "DEMOLITION", type: "INSTALL" },
  { value: "安装+拆旧服务", key: "INSTALLATION_DEMOLITION", type: "INSTALL" },
  { value: "安装服务", key: "INSTALLATION", type: "INSTALL" },
  { value: "测量", key: "MEASUREMENT", type: "INSTALL" }
];
function getServiceType(type) {
  return allServiceTypes.filter(item => item.type === type);
}
export const installServiceTypes = getServiceType("INSTALL");
export const serviceTypes = getServiceType("SERVICE");
export const otherCategorys = [
  { key: "CDBH", value: "电器百货" },
  { key: "ZNMT", value: "智能马桶" },
  { key: "WYBZP", value: "卫浴标准品" },
  { key: "ZNJJYZM", value: "智能家居与照明" }
];
export const categorys = [
  { value: "橱柜", key: "category_chugui" },
  { value: "集成家居", key: "category_yigui" },
  { value: "木门", key: "category_mumen" },
  { value: "卫浴", key: "category_weiyu" },
  { value: "软装", key: "category_qiangshi" },
  {
    value: "装甲门",
    key: "category_zhuangjiamen"
  },
  {
    value: "金属门窗",
    key: "category_jinshumenchuang"
  },
  { value: "优材", key: "category_youcai" },
  { value: "装修", key: "category_zhuangxiu" },
  {
    value: "智能家居与照明",
    key: "category_zhinengjiaju"
  },
  { value: "商橱", key: "category_shangchu" },
  { value: "板材", key: "category_bancai" },
  {
    value: "主材集成",
    key: "category_zhucaijicheng"
  },
  { value: "大家居", key: "category_dajiaju" }
];
export const categoryList = [
  { key: "category_chugui", value: "CHUGUI" },
  { key: "category_yigui", value: "YIGUI" },
  { key: "category_mumen", value: "MUMEN" },
  { key: "category_weiyu", value: "WEIYU" },
  { key: "category_qiangshi", value: "QIANGSHI" },
  { key: "category_zhuangjiamen", value: "ZHUANGJIAMENG" },
  { key: "category_jinshumenchuang", value: "JINSHUMENCHUANG" },
  { key: "category_youcai", value: "YOUCAI" },
  { key: "category_zhuangxiu", value: "ZHUANGXIU" },
  { key: "category_zhinengjiaju", value: "ZHINENGJIAJU" },
  { key: "category_shangchu", value: "SHANGCHU" },
  { key: "category_bancai", value: "BANCAI" },
  { key: "category_zhucaijicheng", value: "ZHUCAIICHENG" },
  { key: "category_dajiaju", value: "DAJIAJU" }
];
export const feeBearingOptions = [
  { key: "AW", value: "集团含安维" },
  { key: "FAW", value: "集团不含安维" },
  { key: "JWX", value: "仅集团维修" }
];