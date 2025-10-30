/**
 * 意向客户表单字段权限配置
 * 用于配置各个字段在不同流程节点下的显示权限
 */

// 流程节点定义
export const processNodes = {
  FORM: "招商信息字段",
  COLLECT: "资质收集字段",
  JOIN: "加盟信息字段",
  COLLECT_PROCESS: "资质审批流程字段",
  JOIN_PROCESS: "加盟审批流程字段"
};

// 字段分组名称映射
export const fieldGroups = {
  basic: "基本信息",
  cost: "费用信息",
  region: "招商区域信息",
  work: "工作/经商信息",
  analysis: "加盟区域经营分析",
  plan: "加盟经营计划与承诺",
  attachments: "加盟相关资料附件",
  follow: "跟进记录",
  recommender: "推荐人信息",
  staff: "招商专员信息",
  workBusinessHisSub: "历年工作/经商信息子表",
  storeLayoutSub: "布局计划/承诺子表",
  advertisingSub: "广告投放计划/承诺子表",
  followRecordSub: "跟进记录子表"
};

export const fieldsConfig = [
  {
    name: "basic",
    label: "基本信息",
    fields: [
      {
        key: "hasSysAgency",
        label: "是否体系内经销商",
        fieldType: "Radio",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "hasCustomerIntend",
        label: "客户意向",
        fieldType: "Radio",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "sourceChannel",
        label: "来源渠道",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "hasMeeting",
        label: "是否见面",
        fieldType: "Radio",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "intendedCountyCode",
        label: "欲投资城市",
        fieldType: "Cascading",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "intendedBrandCategoryCodes",
        label: "欲投资品牌-品类",
        fieldType: "MultiSelect",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "customerName",
        label: "客户姓名",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "customerMobile",
        label: "客户手机号码",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "gender",
        label: "性别",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "educationalQualifications",
        label: "学历",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "maritalStatus",
        label: "婚姻状况",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "marriageCertificateUrl",
        label: "结婚证",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "spouseIdCardUrl",
        label: "配偶身份证",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "ethnic",
        label: "民族",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "birthDate",
        label: "出生日期",
        fieldType: "Date",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "age",
        label: "年龄",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "idCard",
        label: "身份证号码",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "email",
        label: "邮箱",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "houseCountyCode",
        label: "户籍所在城市",
        fieldType: "Cascading",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "address",
        label: "详细地址",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "intendedBrandCategoryNames",
        label: "欲投资品牌品类名称",
        fieldType: "Hidden",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      }
    ]
  },
  {
    name: "cost",
    label: "费用信息",
    fields: [
      {
        key: "performanceBondAmount",
        label: "应缴履约保证金金额(元)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "hasEarnestMoney",
        label: "是否已交保证金",
        fieldType: "Radio",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "intentDepositAmount",
        label: "实缴履约保证金金额(元)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "intentDepositAttment",
        label: "保证金金额收据",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "totalReceivedAmount",
        label: "已开收款金额(元)",
        fieldType: "Display",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "refundAmount",
        label: "退款金额",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "refundVoucherUrl",
        label: "退款支付凭证",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "totalRefundAmount",
        label: "已开退款金额(元)",
        fieldType: "Display",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "tkRemark",
        label: "退款说明",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      }
    ]
  },
  {
    name: "region",
    label: "招商区域信息",
    fields: [
      {
        key: "belongMarketClassify",
        label: "所属事业部",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "channel",
        label: "招商渠道",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "partnerType",
        label: "合作商类型",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "franchiseChannel",
        label: "实际加盟渠道",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "belongLineName",
        label: "所属线别",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "businessAreaName",
        label: "经营区域",
        fieldType: "Dialog",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "businessAreaId",
        label: "经营区域ID",
        fieldType: "Hidden",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "actualJoinAreaName",
        label: "实际加盟区域名称",
        fieldType: "Hidden",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "marketLevel",
        label: "市场等级",
        fieldType: "Hidden",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "businessLineAreaCode",
        label: "业务线区域代码",
        fieldType: "Hidden",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      }
    ]
  },
  {
    name: "work",
    label: "工作/经商信息",
    fields: [
      {
        key: "hasDecorationCompany",
        label: "是否装企公司",
        fieldType: "Radio",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "hasCompetitiveProductAgents",
        label: "是否竞品经销商",
        fieldType: "Radio",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "currentBrand",
        label: "当前经营品牌",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "currentCategory",
        label: "当前经营品类",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "customCooperateBrand",
        label: "定制合作品牌",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "cooperatePrice",
        label: "合作价格(元)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "currentShopArea",
        label: "当前经营店面面积(㎡)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "currentTurnover",
        label: "当前经营项目年度销售业绩(㎡)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "teamSituation",
        label: "团队情况",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "remark",
        label: "备注",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "companyName",
        label: "公司名称",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "companyAddress",
        label: "公司地址",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "companyModel",
        label: "公司经营模式",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "legalPersonName",
        label: "法人姓名",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "legalPersonRela",
        label: "与法人关系",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "stockRightRatio",
        label: "本人股权占比(%)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "businessAge",
        label: "经商年限",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "employeeNum",
        label: "员工数量",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "shopNum",
        label: "门店数量",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "shopAreaSum",
        label: "门店总面积(m²)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "shopAddress",
        label: "门店地址",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "shopRentSituation",
        label: "门店租赁情况",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      }
    ]
  },
  {
    name: "analysis",
    label: "加盟区域经营分析",
    fields: [
      {
        key: "previousYearTransferredSales",
        label: "上年度转让门店业绩",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "currentYearSalesAtTransfer",
        label: "截止转让时当年度业绩",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "localMarketAnalysis",
        label: "当地市场分析",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "previousYearGdpDesc",
        label: "上一年度GDP情况描述",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "previousYearPopulation",
        label: "上一年度人口数量",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "houseDeliveryDesc",
        label: "交房情况描述",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "shoppingMallDesc",
        label: "卖场情况描述",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "largeBusinessPerformance",
        label: "大商业绩情况",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "competitorLayoutAndSales",
        label: "竞品布局及业绩情况",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "localDecorationCompanies",
        label: "当地装修公司情况",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "decorationCompanyName",
        label: "装修公司名称",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "localRanking",
        label: "当地排名",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "completedHouseholds",
        label: "完工户数",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "storeArea",
        label: "店面面积(m²)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "averageOrderValue",
        label: "均单值（万元）",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "franchiseType",
        label: "加盟类型",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      }
    ]
  },
  {
    name: "plan",
    label: "加盟经营计划与承诺",
    fields: [
      {
        key: "companyApplication",
        label: "是否公司名义申请",
        fieldType: "Radio",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "applicationCompanyName",
        label: "申请公司名称",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "applicationCompanyEstablishmentDate",
        label: "公司成立时间",
        fieldType: "Date",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "applicationCompanyAddress",
        label: "申请公司地址",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "franchiseMode",
        label: "加盟经营模式",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "cooperationPeopleCount",
        label: "合作人数",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "personalShareRatio",
        label: "本人持股比例(%)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "plannedInvestment",
        label: "计划投入资金(万元)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "annualSalesPlan",
        label: "年度销售计划(万元)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "voluntaryCompetitorTerminationDate",
        label: "自愿放弃竞品合作终止日期",
        fieldType: "Date",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "cooperationSuccessDate",
        label: "合作成功日期",
        fieldType: "Date",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      }
    ]
  },
  {
    name: "attachments",
    label: "加盟相关资料附件",
    fields: [
      {
        key: "idCardFront",
        label: "身份证正面",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "idCardBack",
        label: "身份证反面",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "educationCertificate",
        label: "相关学历附件",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "personalAssetProof",
        label: "个人资产证明附件",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "creditReport",
        label: "信用报告附件",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "taxRecords",
        label: "税务记录附件",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "leaseContractOrPropertyProof",
        label: "店铺租赁合同/产权证明",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "businessLicense",
        label: "营业执照附件",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "franchiseeFairnessCommitment",
        label: "加盟类签订协议",
        fieldType: "FileList",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "otherSupportMaterialsInternal",
        label: "其他支持材料（内部提供）",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "exitAgreementUrl",
        label: "转让类签订协议",
        fieldType: "FileList",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "transferAgreementUrl",
        label: "转让协议",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "otherSupportMaterialsCustomer",
        label: "其他支持材料（客户提供）",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      }
    ]
  },
  {
    name: "follow",
    label: "跟进记录",
    fields: [
      {
        key: "status",
        label: "跟进状态",
        fieldType: "Radio",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      }
    ]
  },
  {
    name: "recommender",
    label: "推荐人信息",
    fields: [
      {
        key: "recommendedFranchise",
        label: "是否为推荐加盟",
        fieldType: "Radio",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "recommendationType",
        label: "推荐类型",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "recommenderName",
        label: "推荐人姓名",
        fieldType: "UserSelector",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "recommenderNo",
        label: "推荐人工号",
        fieldType: "Text",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "recommenderPhone",
        label: "推荐人电话",
        fieldType: "Text",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "calculateCommission",
        label: "是否核算招商提成",
        fieldType: "Radio",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "gloveSampleTime",
        label: "首套下样时间",
        fieldType: "DateTime",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      }
    ]
  },
  {
    name: "staff",
    label: "招商专员信息",
    fields: [
      {
        key: "assignCO.staffName",
        label: "招商专员姓名",
        fieldType: "Display",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "assignCO.staffNo",
        label: "招商专员工号",
        fieldType: "Display",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "assignCO.staffMobile",
        label: "招商专员手机号码",
        fieldType: "Display",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "assignCO.staffStatus",
        label: "职位状态",
        fieldType: "Display",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "assignCO.staffDepartment",
        label: "所属部门",
        fieldType: "Display",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      }
    ]
  },
  {
    name: "workBusinessHisSub",
    label: "历年工作/经商信息子表",
    fields: [
      {
        key: "workBusinessHis.city",
        label: "公司所在城市",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "workBusinessHis.scale",
        label: "公司经营规模",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "workBusinessHis.startDate",
        label: "任职开始日期",
        fieldType: "Date",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "workBusinessHis.endDate",
        label: "任职结束日期",
        fieldType: "Date",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "workBusinessHis.yearsOfService",
        label: "任职年限",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "workBusinessHis.position",
        label: "任职岗位",
        fieldType: "Input",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "workBusinessHis.numberOfPeopleManaged",
        label: "管理人数",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "workBusinessHis.jobDescription",
        label: "工作内容",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      }
    ]
  },
  {
    name: "followRecordSub",
    label: "跟进记录子表",
    fields: [
      {
        key: "followRecordInfoList.followDt",
        label: "跟进日期",
        fieldType: "Date",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "followRecordInfoList.type",
        label: "跟进形式",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "followRecordInfoList.situationDesc",
        label: "跟进情况描述",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "followRecordInfoList.nextStep",
        label: "下一步计划",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "followRecordInfoList.nextStepRemindDt",
        label: "下一步跟进计划提醒",
        fieldType: "Date",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "followRecordInfoList.followPersonName",
        label: "跟进人姓名",
        fieldType: "Text",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "followRecordInfoList.followPersonNo",
        label: "跟进人工号",
        fieldType: "Text",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "followRecordInfoList.createDt",
        label: "跟进记录时间",
        fieldType: "DateTime",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      }
    ]
  },
  {
    name: "storeLayoutSub",
    label: "潜在意向开店布局子表",
    fields: [
      {
        key: "potentialStoreLayoutList.storeAddressCode",
        label: "店面地址",
        fieldType: "Cascading",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.storeAddress",
        label: "店面地址名称",
        fieldType: "Hidden",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "potentialStoreLayoutList.detailedStoreAddress",
        label: "店面详细地址",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.renovationType",
        label: "整改类型",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.renovationTypeName",
        label: "整改类型名称",
        fieldType: "Hidden",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "potentialStoreLayoutList.storeNature",
        label: "店面性质",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.storeNatureName",
        label: "店面性质名称",
        fieldType: "Hidden",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "potentialStoreLayoutList.oldStoreName",
        label: "承接老商店面名称",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.storeChannel",
        label: "店面属性",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.storeChannelName",
        label: "店面属性名称",
        fieldType: "Hidden",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: true
      },
      {
        key: "potentialStoreLayoutList.storeArea",
        label: "店面面积(m²)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.rentCost",
        label: "租金成本(元/m²/月)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.decorationCost",
        label: "装修费用(万元)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.operatingCost",
        label: "运营费用(万元)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.annualSalesTarget",
        label: "年度销售目标(万元)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.openingDeadline",
        label: "开业截止时间",
        fieldType: "Date",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.leaseExpiryDate",
        label: "租赁到期时间",
        fieldType: "Date",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialStoreLayoutList.storePhotos",
        label: "店面照片",
        fieldType: "Upload",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      }
    ]
  },
  {
    name: "advertisingSub",
    label: "潜在广告投放承诺子表",
    fields: [
      {
        key: "potentialAdvertisingList.advertisingType",
        label: "广告投放类型",
        fieldType: "Select",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialAdvertisingList.advertisingBudget",
        label: "广告投放预算(万元)",
        fieldType: "Number",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      },
      {
        key: "potentialAdvertisingList.advertisingDescription",
        label: "广告投放描述",
        fieldType: "Textarea",
        nodes: {
          FORM: true,
          COLLECT: true,
          JOIN: true,
          COLLECT_PROCESS: true,
          JOIN_PROCESS: true
        },
        required: false,
        systemKey: false
      }
    ]
  }
];

// 字段类型定义
export const fieldTypes = {
  Input: "文本输入",
  Select: "下拉选择",
  Radio: "单选框",
  Upload: "文件上传",
  Date: "日期选择",
  DateTime: "日期时间选择",
  Number: "数字输入",
  Textarea: "文本域",
  Table: "表格",
  Cascading: "级联选择",
  MultiSelect: "多选下拉",
  Dialog: "对话框选择",
  FileList: "文件列表",
  UserSelector: "用户选择器",
  Text: "文本显示",
  Hidden: "隐藏字段",
  Display: "显示字段",
  Object: "对象类型"
};
