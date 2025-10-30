/**
 * 填报统计列表表头
 * 业务上可能会有多个补贴流程，每个流程的表头不一样，所以为方便代码维护把表头单独出来
 * @flowKey 营销补贴关系维护流程key
 * @label   列表对应的字段名称
 * @attr    列表对应的字段，与接口字段对应
 */
const yjjzzgsbHead = [
  {
    label: "流程编号",
    attr: "instId"
  },
  {
    label: "所属事业部",
    attr: "classifyName"
  },
  {
    label: "组织编码",
    attr: "orgNo"
  },
  {
    label: "商场名称",
    attr: "orgName"
  },
  {
    label: "商场级别",
    attr: "marketLevel"
  },
  {
    label: "所属经销部",
    attr: "classifySalesName"
  },
  {
    label: "所属线别",
    attr: "belongClassify"
  },
  {
    label: "新开店面名称",
    attr: "newShopName"
  },
  {
    label: "合作装企名字（全称）",
    attr: "enterpriseName"
  },
  {
    label: "选择实体门店",
    attr: "entityShop"
  },
  {
    label: "展示方式",
    attr: "showType"
  },
  {
    label: "衣柜展示面积㎡",
    attr: "showArea"
  },
  {
    label: "申报编号",
    attr: "declareNumber"
  },
  {
    label: "经销商提交时间",
    attr: "instCreateTime"
  },
  {
    label: "最后节点提交时间",
    attr: "lastNodeDt"
  }
];
const yjjzzgjhHead = [
  {
    label: "流程编号",
    attr: "instId"
  },
  {
    label: "所属事业部",
    attr: "classifyName"
  },
  {
    label: "组织编码",
    attr: "orgNo"
  },
  {
    label: "商场名称",
    attr: "orgName"
  },
  {
    label: "商场级别",
    attr: "marketLevel"
  },
  {
    label: "所属经销部",
    attr: "classifySalesName"
  },
  {
    label: "所属线别",
    attr: "belongClassify"
  },
  {
    label: "装企名称",
    attr: "enterpriseName"
  },
  {
    label: "店面名称",
    attr: "shopName"
  },
  {
    label: "所在行政区",
    attr: "region"
  },
  {
    label: "店面详细地址",
    attr: "shopAddress"
  },
  {
    label: "定位",
    attr: "address"
  },
  {
    label: "经销商提交时间",
    attr: "instCreateTime"
  },
  {
    label: "最后节点提交时间",
    attr: "lastNodeDt"
  },
  {
    label: "样品套数",
    attr: "sampleNumber"
  }
]
let tableHeader = [
  {
    flowKey: "wycxbt",
    header: [
      {
        label: "商场名称",
        attr: "orgName"
      },
      {
        label: "市场级别",
        attr: "marketLevel"
      },
      {
        label: "省份",
        attr: "province"
      },
      {
        label: "所属线别",
        attr: "belongClassify"
      },
      {
        label: "加盟日期",
        attr: "joinDt"
      },
      {
        label: "申请日期",
        attr: "applyDt"
      },
      {
        label: "补贴类型",
        attr: "subsidiesType"
      },
      {
        label: "活动主题",
        attr: "subject"
      },
      {
        label: "活动日期",
        attr: "activityDt"
      },
      {
        label: "活动参与商场数量",
        attr: "applyDt"
      },
      {
        label: "活动日期",
        attr: "activityDt"
      },
      {
        label: "活动参与商场名称",
        attr: "orgNames"
      },
      {
        label: "活动日期",
        attr: "activityDt"
      },
      {
        label: "舞台及节目预计费用",
        attr: "stageProgramBudget"
      },
      {
        label: "活动场地预计费用",
        attr: "fieldBudget"
      },
      {
        label: "活动物料预计费用",
        attr: "materielBudget"
      },
      {
        label: "活动物料/公司礼品预计费用",
        attr: "giftBudget"
      },
      {
        label: "申请舞台及节目支持费用额度",
        attr: "stageProgramSupport"
      },
      {
        label: "申请活动场地支持费用额度",
        attr: "fieldSupport"
      },
      {
        label: "申请活动物料支持费用额度",
        attr: "materielSupport"
      },
      {
        label: "申请活动物料/公司礼品支持费用额度",
        attr: "stageSupport"
      },
      {
        label: "申请活动策划执行费用额度",
        attr: "planApply"
      },
      {
        label: "上传活动核销资料",
        attr: "material"
      },
      {
        label: "舞台及节目费用",
        attr: "stageProgramCost"
      },
      {
        label: "活动场地费用",
        attr: "fieldCost"
      },
      {
        label: "活动物料制作费用",
        attr: "materielCost"
      },
      {
        label: "申请活动物料/公司礼品支持费用",
        attr: "giftCost"
      },
      {
        label: "活动策划执行制作费用",
        attr: "makeCost"
      },
      {
        label: "代理公司名称",
        attr: "agentName"
      },
      {
        label: "代理公司联系人",
        attr: "agentMan"
      },
      {
        label: "代理公司联系电话",
        attr: "agentTelephone"
      }
    ]
  },
  {
    flowKey: "wyzgbt",
    header: [
      {
        label: "商场名称",
        attr: "orgName"
      },
      {
        label: "市场级别",
        attr: "marketLevel"
      },
      {
        label: "所属线别",
        attr: "belongClassify"
      },
      {
        label: "加盟时间",
        attr: "joinDt"
      },
      {
        label: "申请日期",
        attr: "applyDt"
      },
      {
        label: "商场联系人",
        attr: "orgLinkName"
      },
      {
        label: "商场联系电话",
        attr: "orgLinkMobile"
      },
      {
        label: "门店名称",
        attr: "shopName"
      },
      {
        label: "属强势卖场",
        attr: "isStrong"
      },
      {
        label: "店面位置",
        attr: "shopPosition"
      },
      {
        label: "店面位置",
        attr: "shopPosition"
      },
      {
        label: "店面位置",
        attr: "shopPosition"
      },
      {
        label: "店面地址",
        attr: "shopAddress"
      },
      {
        label: "补贴类型",
        attr: "subsidiesType"
      },
      {
        label: "店面进驻日期",
        attr: "shopEnterDt"
      },
      {
        label: "目前已有店面数量",
        attr: "shopNumber"
      },
      {
        label: "店面验收时间",
        attr: "shopCheckDt"
      },
      {
        label: "经销商性质",
        attr: "classifySalesNature"
      },
      {
        label: "是否为2021年新入驻商场",
        attr: "isIn"
      },
      {
        label: "入驻时间",
        attr: "inDt"
      },
      {
        label: "店面性质",
        attr: "shopNature"
      },
      {
        label: "装修类型",
        attr: "decorateType"
      },
      {
        label: "店面面积",
        attr: "shopArea"
      },
      {
        label: "实际设计面积(除去公摊及办公面积)",
        attr: "actualArea"
      },
      {
        label: "最低面积要求",
        attr: "minArea"
      },
      {
        label: "是否达标",
        attr: "isNorm"
      },
      {
        label: "三大空间上样是否达标",
        attr: "isSpacesNorm"
      },
      {
        label: "智能马桶专区是否达标(综合店面)",
        attr: "isToiletNormComprehensive"
      },
      {
        label: "花洒专区是否达标",
        attr: "isShowerHeadNorm"
      },
      {
        label: "淋浴房专区是否达标",
        attr: "isShowerRoomNorm"
      },
      {
        label: "完成装修时间",
        attr: "decorateEndDt"
      },
      {
        label: "是否有淋浴房专卖店",
        attr: "isShowerRoom"
      },
      {
        label: "淋浴房专卖店面积",
        attr: "showerRoomArea"
      },
      {
        label: "淋浴房专卖店最低面积要求",
        attr: "showerRoomMinArea"
      },
      {
        label: "应派发饰品额度",
        attr: "ornamentCost"
      },
      {
        label: "实际饰品配发金额",
        attr: "actualOrnamentCost"
      },
      {
        label: "饰品是否达标",
        attr: "isOrnament"
      },
      {
        label: "是否享受设计费补贴",
        attr: "isDesignSubsidies"
      },
      {
        label: "设计费补贴金额",
        attr: "designSubsidiesCost"
      },
      {
        label: "智能马桶专区装修类型",
        attr: "intelligentToiletType"
      },
      {
        label: "智能马桶专区整改展示数量",
        attr: "intelligentToiletNumber"
      },
      {
        label: "智能马桶专区是否达标",
        attr: "isToiletNorm"
      },
      {
        label: "智能马桶专区完成装修时间",
        attr: "intelligentToiletDt"
      },
      {
        label: "首批下样时间",
        attr: "firstSampleDt"
      },
      {
        label: "完整下样时间",
        attr: "completeSampleDt"
      },
      {
        label: "上样金额",
        attr: "sampleCost"
      },
      {
        label: "样品是否按平面图设计要求完整下单",
        attr: "isCompleteSample"
      },
      {
        label: "浴室柜上样标准销售价（全品）",
        attr: "bathroomArkNormPrice"
      },
      {
        label: "浴室柜上样结算价（全品）",
        attr: "bathroomArkSettlementPrice"
      },
      {
        label: "淋浴房上样标准销售价(全品)",
        attr: "allShowerRoomNormPrice"
      },
      {
        label: "淋浴房上样结算价(全品)",
        attr: "allShowerRoomSettlementPrice"
      },
      {
        label: "淋浴房上样标准销售价（专卖店）",
        attr: "showerRoomNormPrice"
      },
      {
        label: "淋浴房上样结算价（专卖店）",
        attr: "showerRoomSettlementPrice"
      },
      {
        label: "基准装修补贴",
        attr: "marketBenchmarkQuota"
      },
      {
        label: "装修补贴面积系数B",
        attr: "decorationSubsidyAreaCoefficient"
      },
      {
        label: "三大空间上样展示区调整系数H",
        attr: "spacesSampleCoefficient"
      },
      {
        label: "淋浴房专区展示区调整系数I",
        attr: "showerRoomNormCoefficient"
      },
      {
        label: "智能马桶专区展示区调整系数J",
        attr: "intelligentToiletCoefficient"
      },
      {
        label: "花洒专区展示区调整系数K",
        attr: "showerHeadCoefficient"
      },
      {
        label: "其他系数L",
        attr: "otherCoefficientL"
      },
      {
        label: "合计装修补贴M",
        attr: "totalDecorateSubsidies"
      },
      {
        label: "淋浴房专卖店装修补贴（有淋浴房专卖店填写）N",
        attr: "showerRoomSubsidies"
      },
      {
        label: "合同金额NZ",
        attr: "contractAmount"
      },
      {
        label: "强势卖场补贴基准额度O",
        attr: "showerRoomSubsidies"
      },
      {
        label: "卖场系数为",
        attr: "showerRoomSubsidies"
      },
      {
        label: "位置系数Q",
        attr: "addressCoefficient"
      },
      {
        label: "面积系数R",
        attr: "areaCoefficient"
      },
      {
        label: "其他系数S",
        attr: "otherCoefficientS"
      },
      {
        label: "合计强势卖场补贴T",
        attr: "totalStrongSubsidies"
      },
      {
        label: "淋浴房专区展示区调整系数I",
        attr: "showerRoomNormCoefficient"
      },
      {
        label: "饰品补贴扣减金额U",
        attr: "ornamentSubsidyDeductionAmount"
      },
      {
        label: "装修和饰品合计补贴金额V",
        attr: "totalDecorateOrnamentAmount"
      },
      {
        label: "浴室柜样品上样金额W",
        attr: "bathroomArkAmount"
      },
      {
        label: "A.浴室柜样板补贴金额（有样板补贴填写）X",
        attr: "bathroomArkTemplateAmount"
      },
      {
        label: "淋浴房样品上样金额Y",
        attr: "showerRoomAmount"
      },
      {
        label: "B.淋浴房样板补贴金额（有样板补贴填写）Z",
        attr: "showerRoomTemplateAmount"
      },
      {
        label: "淋浴房样板补贴金额（淋浴房专卖）",
        attr: "showerRoomSubsidy"
      },
      {
        label: "合计样板补贴G",
        attr: "totalTemplateAmount"
      },
      {
        label: "整改装修补贴套数",
        attr: "decorateSubsidyNumber"
      },
      {
        label: "智能马桶专区补贴金额C",
        attr: "intelligentToiletSubsidy"
      },
      {
        label: "合计补贴金额A",
        attr: "totalSubsidy"
      },
      {
        label: "剩余20%补贴",
        attr: "remainingSubsidyAmount"
      }
    ]
  },
  {
    flowKey: "wyggbtsb",
    header: [
      {
        label: "商场名称",
        attr: "orgName"
      },
      {
        label: "市场级别",
        attr: "marketLevel"
      },
      {
        label: "省份",
        attr: "province"
      },
      {
        label: "所属线别",
        attr: "belongClassify"
      },
      {
        label: "加盟日期",
        attr: "joinDt"
      },
      {
        label: "申请日期",
        attr: "applyDt"
      },
      {
        label: "补贴类型",
        attr: "subsidiesType"
      },
      {
        label: "户外广告类型",
        attr: "adTypeNoe"
      },
      {
        label: "位置及周边环境文字描述",
        attr: "describeNoe"
      },
      {
        label: "尺寸(长)",
        attr: "lengthNoe"
      },
      {
        label: "尺寸(宽)",
        attr: "widthNoe"
      },
      {
        label: "投放时段",
        attr: "putTime"
      },
      {
        label: "报价",
        attr: "priceNoe"
      },
      {
        label: "折扣",
        attr: "discountNoe"
      },
      {
        label: "折后价",
        attr: "discountPriceNoe"
      },
      {
        label: "其他费用",
        attr: "otherExpensesNoe"
      },
      {
        label: "申报总额",
        attr: "totalExpensesNoe"
      },
      {
        label: "公司承担占比",
        attr: "companyPercentNoe"
      },
      {
        label: "商场承担占比",
        attr: "shopPercentNoe"
      },
      {
        label: "广告代理公司名称",
        attr: "agentNameNoe"
      },
      {
        label: "广告代理公司联系人",
        attr: "agentManNoe"
      },
      {
        label: "广告代理公司联系人职务",
        attr: "agentPostNoe"
      },
      {
        label: "广告代理公司联系固话",
        attr: "agentTelephoneNoe"
      },
      {
        label: "广告代理公司联系手机",
        attr: "agentMobileNoe"
      },
      {
        label: "公司承担金额",
        attr: "companyExpensesNoe"
      },
      {
        label: "商场承担金额",
        attr: "shopExpensesNoe"
      },
      {
        label: "户外广告类型2",
        attr: "companyExpensesNoe"
      },
      {
        label: "尺寸(长)2",
        attr: "lengthTwo"
      },
      {
        label: "尺寸(宽)2",
        attr: "widthTwo"
      },
      {
        label: "投放时段2",
        attr: "putTimeTwo"
      },
      {
        label: "报价2",
        attr: "priceTwo"
      },
      {
        label: "折后价2",
        attr: "discountPriceTwo"
      },
      {
        label: "其他费用2",
        attr: "otherExpensesTwo"
      },
      {
        label: "申报总额2",
        attr: "otalExpensesTwo"
      },
      {
        label: "公司承担占比2",
        attr: "companyPercentTwo"
      },
      {
        label: "商场承担占比2",
        attr: "shopPercentTwo"
      },
      {
        label: "广告代理公司名称2",
        attr: "agentNameTwo"
      },
      {
        label: "广告代理公司联系人2",
        attr: "agentManTwo"
      },
      {
        label: "广告代理公司联系人职务2",
        attr: "agentPostTwo"
      },
      {
        label: "广告代理公司联系固话2",
        attr: "agentTelephoneTwo"
      },
      {
        label: "广告代理公司联系手机2",
        attr: "agentMobileTwo"
      },
      {
        label: "公司承担金额2",
        attr: "companyExpensesTwo"
      },
      {
        label: "商场承担金额2",
        attr: "shopExpensesTwo"
      },
      {
        label: "户外广告类型3",
        attr: "adTypeThree"
      },
      {
        label: "位置及周边环境文字描述3",
        attr: "describeThree"
      },
      {
        label: "尺寸(长)3",
        attr: "lengthThree"
      },
      {
        label: "尺寸(宽)3",
        attr: "widthThree"
      },
      {
        label: "投放时段3",
        attr: "putTimeThree"
      },
      {
        label: "报价3",
        attr: "priceThree"
      },
      {
        label: "折扣3",
        attr: "discountThree"
      },
      {
        label: "折后价3",
        attr: "discountPriceThree"
      },
      {
        label: "其他费用3",
        attr: "otherExpensesThree"
      },
      {
        label: "申报总额3",
        attr: "totalExpensesThree"
      },
      {
        label: "公司承担占比3",
        attr: "companyPercentThree"
      },
      {
        label: "商场承担占比3",
        attr: "shopPercentThree"
      },
      {
        label: "广告代理公司名称3",
        attr: "agentNameThree"
      },
      {
        label: "广告代理公司联系人3",
        attr: "agentManThree"
      },
      {
        label: "广告代理公司联系人职务3",
        attr: "agentPostThree"
      },
      {
        label: "广告代理公司联系固话3",
        attr: "agentTelephoneThree"
      },
      {
        label: "广告代理公司联系手机3",
        attr: "agentMobileThree"
      },
      {
        label: "广告代理公司联系人职务3",
        attr: "agentPostThree"
      },
      {
        label: "公司承担金额3",
        attr: "companyExpensesThree"
      },
      {
        label: "商场承担金额3",
        attr: "shopExpensesThree"
      },
      {
        label: "户外广告类型（核销）1",
        attr: "adTypeVerOne"
      },
      {
        label: "位置及周边环境文字描述（核销）1",
        attr: "describeVerOne"
      },
      {
        label: "尺寸(长)（核销）1",
        attr: "lengthVerOne"
      },
      {
        label: "尺寸(宽)（核销）1",
        attr: "widthVerOne"
      },
      {
        label: "投放开始时间（核销）1",
        attr: "startDtVerOne"
      },
      {
        label: "投放结束时间（核销）1",
        attr: "endDtVerOne"
      },
      {
        label: "公司承担占比（核销）1",
        attr: "companyPercentVerOne"
      },
      {
        label: "广告代理公司名称（核销）1",
        attr: "agentNameVerOne"
      },
      {
        label: "广告代理公司联系人（核销）1",
        attr: "agentManVerOne"
      },
      {
        label: "广告代理公司联系人职务（核销）1",
        attr: "agentPostVerOne"
      },
      {
        label: "广告代理公司联系固话（核销）1",
        attr: "agentTelephVerOne"
      },
      {
        label: "广告代理公司联系手机（核销）1",
        attr: "agentMobileVerOne"
      },
      {
        label: "户外广告类型（核销）2",
        attr: "adTypeVerTwo"
      },
      {
        label: "位置及周边环境文字描述（核销）2",
        attr: "describeVerTwo"
      },
      {
        label: "尺寸(长)（核销）2",
        attr: "lengthVerTwo"
      },
      {
        label: "尺寸(宽)（核销）2",
        attr: "widthVerTwo"
      },
      {
        label: "投放开始时间（核销）2",
        attr: "startDtVerTwo"
      },
      {
        label: "投放结束时间（核销）2",
        attr: "endDtVerTwo"
      },
      {
        label: "公司承担占比（核销）2",
        attr: "companyPercentVerTwo"
      },
      {
        label: "广告代理公司名称（核销）2",
        attr: "agentNameVerTwo"
      },
      {
        label: "广告代理公司联系人（核销）2",
        attr: "agentManVerTwo"
      },
      {
        label: "广告代理公司联系人职务（核销）2",
        attr: "agentPostVerTwo"
      },
      {
        label: "广告代理公司联系固话（核销）2",
        attr: "agentTelephVerTwo"
      },
      {
        label: "广告代理公司联系手机（核销）2",
        attr: "agentMobileVerTwo"
      },
      {
        label: "户外广告类型（核销）3",
        attr: "adTypeVerThree"
      },
      {
        label: "位置及周边环境文字描述（核销）3",
        attr: "describeVerThree"
      },
      {
        label: "尺寸(长)（核销）3",
        attr: "lengthVerThree"
      },
      {
        label: "尺寸(宽)（核销）3",
        attr: "widthVerThree"
      },
      {
        label: "投放开始时间（核销）3",
        attr: "startDtVerThree"
      },
      {
        label: "投放结束时间（核销）3",
        attr: "endDtVerThree"
      },
      {
        label: "公司承担占比（核销）3",
        attr: "companyPercentVerThree"
      },
      {
        label: "广告代理公司名称（核销）3",
        attr: "agentNameVerThree"
      },
      {
        label: "广告代理公司联系人（核销）3",
        attr: "agentManVerThree"
      },
      {
        label: "广告代理公司联系人职务（核销）3",
        attr: "agentPostVerThree"
      },
      {
        label: "广告代理公司联系固话（核销）3",
        attr: "agentTelephVerThree"
      },
      {
        label: "广告代理公司联系手机（核销）3",
        attr: "agentMobileVerThree"
      }
    ]
  },
  // 木门装修补贴
  {
    flowKey: "mmzxbt",
    header: [
      {
        label: "流程编号",
        attr: "instId"
      },
      {
        label: "省份",
        attr: "province"
      },
      {
        label: "商场名称",
        attr: "orgName"
      },
      {
        label: "市场级别",
        attr: "marketLevel"
      },
      {
        label: "所属线别",
        attr: "belongClassify"
      },
      {
        label: "加盟时间",
        attr: "joinDt"
      },
      {
        label: "商场联系人",
        attr: "orgLinkName"
      },
      {
        label: "联系电话",
        attr: "orgLinkMobile"
      },
      {
        label: "门店名称",
        attr: "shopName"
      },
      {
        label: "店面所在卖场具体位置",
        attr: "shopLocation"
      },
      {
        label: "店面实用面积",
        attr: "shopRealArea"
      },
      {
        label: "店面验收时间",
        attr: "shopCheckDt"
      },
      {
        label: "装修补贴类型",
        attr: "subsidyType"
      },
      {
        label: "店面类型",
        attr: "shopType"
      },
      {
        label: "整改类型",
        attr: "shopChangeType"
      },
      {
        label: "申请补贴金额",
        attr: "subsidyFee"
      },
      {
        label: "家居建材卖场负责人姓名",
        attr: "marketLeaderName"
      },
      {
        label: "家居建材卖场负责人电话",
        attr: "marketLeaderPhone"
      },
      {
        label: "装修补贴总金额",
        attr: "totalFee"
      },
      {
        label: "本次补贴金额",
        attr: "thisFee"
      },
      {
        label: "初审金额核算规则",
        attr: "firstFeeRule"
      },
      {
        label: "本次最终补贴金额",
        attr: "finalFee"
      },
      {
        label: "附件",
        attr: "attachments"
      },
      {
        label: "商场填报日期",
        attr: "marketStartDate"
      },
      {
        label: "商场管理员",
        attr: "marketAdmin"
      },
      {
        label: "商场管理员申请时间",
        attr: "marketAdminApplyDt"
      },
      {
        label: "内务主管",
        attr: "innerAdmin"
      },
      {
        label: "内务主管审核时间",
        attr: "innerAdminChkDt"
      },
      {
        label: "大区经理",
        attr: "areaManager"
      },
      {
        label: "大区经理审核时间",
        attr: "areaManagerChkDt"
      },
      {
        label: "经销部经理",
        attr: "saleManager"
      },
      {
        label: "经销部经理审核时间",
        attr: "saleManagerChkDt"
      },
      {
        label: "内务部经理",
        attr: "innerManager"
      },
      {
        label: "内务部经理审核时间",
        attr: "innerManagerChkDt"
      },
      {
        label: "总经理审核",
        attr: "generalManager"
      },
      {
        label: "总经理审核时间",
        attr: "generalManagerChkDt"
      }
    ]
  },
  // 木门展示设计
  {
    flowKey: "mmzssjys",
    header: [
      {
        label: "流程编号",
        attr: "instId"
      },
      {
        label: "商场名称",
        attr: "orgName"
      },
      {
        label: "市场级别",
        attr: "marketLevel"
      },
      {
        label: "所属线别",
        attr: "belongClassify"
      },
      {
        label: "加盟时间",
        attr: "joinDt"
      },
      {
        label: "验收日期",
        attr: "shopCheckDt"
      },
      {
        label: "展示面积",
        attr: "shopShowArea"
      },
      {
        label: "店面名称",
        attr: "shopName"
      },
      {
        label: "店面类型",
        attr: "shopType"
      },
      {
        label: "店面属性",
        attr: "shopProp"
      },
      {
        label: "装修类型",
        attr: "decorateType"
      },
      {
        label: "附件",
        attr: "attachments"
      },
      {
        label: "商场填报日期",
        attr: "applyDt"
      },
      {
        label: "展示设计师",
        attr: "designer"
      },
      {
        label: "验收总分",
        attr: "finalScore"
      },
      {
        label: "设计主管审核时间",
        attr: "auditTime"
      }
    ]
  },
  // 木门核心卖场
  {
    flowKey: "mmhxmc",
    header: [
      {
        label: "流程编号",
        attr: "instId"
      },
      {
        label: "省份",
        attr: "province"
      },
      {
        label: "商场名称",
        attr: "orgName"
      },
      {
        label: "市场级别",
        attr: "marketLevel"
      },
      {
        label: "所属线别",
        attr: "belongClassify"
      },
      {
        label: "加盟时间",
        attr: "joinDt"
      },
      {
        label: "商场联系人",
        attr: "orgLinkName"
      },
      {
        label: "联系电话",
        attr: "orgLinkMobile"
      },
      {
        label: "门店名称",
        attr: "shopName"
      },
      {
        label: "新开独立木门店所在核心卖场",
        attr: "marketLocation"
      },
      {
        label: "店面所在卖场具体位置",
        attr: "shopLocation"
      },
      {
        label: "店面实用面积",
        attr: "shopRealArea"
      },
      {
        label: "店面验收时间",
        attr: "shopCheckDt"
      },
      {
        label: "申请补贴金额",
        attr: "subsidyFee"
      },
      {
        label: "家居建材卖场负责人姓名",
        attr: "marketLeaderName"
      },
      {
        label: "家居建材卖场负责人电话",
        attr: "marketLeaderPhone"
      },
      {
        label: "店面类型",
        attr: "shopType"
      },
      {
        label: "整改类型",
        attr: "shopChangeType"
      },
      {
        label: "初审金额",
        attr: "firstFee"
      },
      {
        label: "初审金额核算规则",
        attr: "firstFeeRule"
      },
      {
        label: "最终补贴总金额",
        attr: "finalFee"
      },
      {
        label: "附件",
        attr: "attachments"
      },

      {
        label: "商场填报日期",
        attr: "marketStartDate"
      },
      {
        label: "商场管理员",
        attr: "marketAdmin"
      },
      {
        label: "商场管理员申请时间",
        attr: "marketAdminApplyDt"
      },
      {
        label: "内务主管",
        attr: "innerAdmin"
      },
      {
        label: "内务主管审核时间",
        attr: "innerAdminChkDt"
      },
      {
        label: "大区经理",
        attr: "areaManager"
      },
      {
        label: "大区经理审核时间",
        attr: "areaManagerChkDt"
      },
      {
        label: "经销部经理",
        attr: "saleManager"
      },
      {
        label: "经销部经理审核时间",
        attr: "saleManagerChkDt"
      },
      {
        label: "内务部经理",
        attr: "innerManager"
      },
      {
        label: "内务部经理审核时间",
        attr: "innerManagerChkDt"
      },
      {
        label: "总经理审核",
        attr: "generalManager"
      },
      {
        label: "总经理审核时间",
        attr: "generalManagerChkDt"
      }
    ]
  },
  // 衣柜家装整改申报
  {
    flowKey: "yjjzzgsb",
    header: yjjzzgsbHead
  },
  // 衣柜家装整改稽核
  {
    flowKey: "yjjzzgjh",
    header: yjjzzgjhHead
  },
  // 二部家装整改申报
  {
    flowKey: "desybyjzzsb",
    header: yjjzzgsbHead
  },
  // 二部家装整改稽核
  {
    flowKey: "desybyjjzzgjh",
    header: yjjzzgjhHead
  },
  // 三部家装整改申报
  {
    flowKey: "dssybyjzzsb",
    header: yjjzzgsbHead
  },
  // 三部家装整改稽核
  {
    flowKey: "dssybyjzzjh",
    header: yjjzzgjhHead
  }
];

export default tableHeader;
