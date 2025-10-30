export const fields = [
  {
    label: "所属事业线",
    key: "belongMarketClassify",
    type: "select",
    dict: "",
    options: []
  },
  {
    label: "商场名称",
    key: "orgName",
    type: "input",
    dict: "",
    options: []
  },
  {
    label: "商场组织编码",
    key: "orgNo",
    type: "input",
    dict: "",
    options: []
  },
  {
    label: "门店名称",
    key: "shopName",
    type: "input",
    dict: "",
    options: []
  },
  {
    label: "门店编码",
    key: "shopNo",
    type: "input",
    dict: "",
    options: []
  },
  {
    label: "门店自编号",
    key: "shopCode",
    type: "input",
    dict: "",
    options: []
  },
  {
    label: "卖场类型",
    key: "marketType",
    type: "select",
    dict: "ROOT_ASSP_market_type",
    options: []
  },
  {
    label: "整改类型",
    key: "shopDecorateType",
    type: "select",
    dict: "ROOT_ASSP_reform_type",
    options: []
  },
  {
    label: "店面类型",
    key: "shopType",
    type: "select",
    dict: "ROOT_ASSP_shop_type",
    options: []
  },
  {
    label: "门店状态",
    key: "shopStatus",
    type: "select",
    dict: "",
    options: [
      {
        label: "正常",
        value: 0
      },
      {
        label: "关闭",
        value: 1
      }
    ]
  },
  {
    label: "店面位置",
    key: "shopPositionType",
    type: "select",
    dict: "ROOT_ASSP_shop_location",
    options: []
  },
  {
    label: "店面渠道",
    key: "shopChannel",
    type: "select",
    dict: "ROOT_ASSP_shop_channel",
    options: []
  },
  {
    label: "卖场布局",
    key: "marketLayout",
    type: "select",
    dict: "ROOT_ASSP_maket_arrangement",
    options: []
  },
  {
    label: "客户性质",
    key: "customerProperty",
    type: "select",
    dict: "ROOT_ASSP_customer_properties",
    options: []
  },
  {
    label: "店面总面积",
    key: "shopTotalArea",
    type: "number",
    dict: "",
    options: []
  },
  {
    label: "验收面积",
    key: "acceptanceArea",
    type: "number",
    dict: "",
    options: []
  },
  {
    label: "上一次全新装修时间",
    key: "lastCompleteRenovationTime",
    type: "timerange",
    dict: "",
    options: []
  },
  {
    label: "首套下样时间",
    key: "firstSampleDate",
    type: "timerange",
    dict: "",
    options: []
  },
  {
    label: "最后一套下样时间",
    key: "lastSampleDate",
    type: "timerange",
    dict: "",
    options: []
  },
  {
    label: "验收时间",
    key: "acceptanceTime",
    type: "timerange",
    dict: "",
    options: []
  },
  {
    label: "验收结果",
    key: "acceptanceResult",
    type: "select",
    dict: "",
    options: [
      {
        label: "验收通过",
        value: "验收通过"
      },
      {
        label: "验收不通过",
        value: "验收不通过"
      }
    ]
  },
  {
    label: "更新人",
    key: "lastUpdator",
    type: "input",
    dict: "",
    options: []
  },
  {
    label: "更新时间",
    key: "lastUpdateDt",
    type: "timerange",
    dict: "",
    options: []
  }
];

export const operetions = [
  {
    label: "等于",
    key: "EQUAL",
    type: ["select", "input", "number"]
  },
  {
    label: "不等于",
    key: "NOT_EQUAL",
    type: ["select", "input", "number"]
  },
  {
    label: "包含",
    key: "LIKE",
    type: ["input"]
  },
  {
    label: "范围内",
    key: "BETWEEN",
    type: ["timerange", "number"]
  },
  {
    label: "不在范围内",
    key: "LESS,GREAT",
    type: ["timerange"]
  },
  {
    label: "<",
    key: "LESS",
    type: ["number"]
  },
  {
    label: "≤",
    key: "LESS_EQUAL",
    type: ["number"]
  },
  {
    label: ">",
    key: "GREAT",
    type: ["number"]
  },
  {
    label: "≥",
    key: "GREAT_EQUAL",
    type: ["number"]
  }
];
