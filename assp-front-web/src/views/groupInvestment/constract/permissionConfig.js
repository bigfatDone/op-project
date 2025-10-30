[
  {
    key: "hasSysAgency",
    label: "是否体系内经销商",
    fieldType: "Radio",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: true,
    systemKey: true,
    group: "basic"
  },
  {
    key: "hasCustomerIntend",
    label: "客户意向",
    fieldType: "Radio",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: true,
    systemKey: true,
    group: "basic"
  },
  {
    key: "sourceChannel",
    label: "来源渠道",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "basic"
  },
  {
    key: "hasMeeting",
    label: "是否见面",
    fieldType: "Radio",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "basic"
  },
  {
    key: "customerName",
    label: "客户姓名",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: true,
    systemKey: false,
    group: "basic"
  },
  {
    key: "customerMobile",
    label: "客户手机号码",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: true,
    systemKey: false,
    group: "basic"
  },
  {
    key: "gender",
    label: "性别",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "basic"
  },
  {
    key: "educationalQualifications",
    label: "学历",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "basic"
  },
  {
    key: "maritalStatus",
    label: "婚姻状况",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "basic"
  },
  {
    key: "marriageCertificateUrl",
    label: "结婚证",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "basic"
  },
  {
    key: "spouseIdCardUrl",
    label: "配偶身份证",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "basic"
  },
  {
    key: "ethnic",
    label: "民族",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "basic"
  },
  {
    key: "birthDate",
    label: "出生日期",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "basic"
  },
  {
    key: "age",
    label: "年龄",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "basic"
  },
  {
    key: "idCard",
    label: "身份证号码",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "basic"
  },
  {
    key: "email",
    label: "邮箱",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "basic"
  },
  {
    key: "houseCountyCode",
    label: "户籍所在城市",
    fieldType: "Cascading",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "basic"
  },
  {
    key: "address",
    label: "详细地址",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "basic"
  },
  {
    key: "intendedCountyCode",
    label: "欲投资城市",
    fieldType: "Cascading",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: true,
    systemKey: true,
    group: "region"
  },
  {
    key: "intendedBrandCategoryCodes",
    label: "欲投资品牌-品类",
    fieldType: "MultiSelect",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: true,
    systemKey: true,
    group: "region"
  },
  {
    key: "belongMarketClassify",
    label: "所属事业部",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: true,
    systemKey: true,
    group: "region"
  },
  {
    key: "channel",
    label: "招商渠道",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: true,
    systemKey: true,
    group: "region"
  },
  {
    key: "partnerType",
    label: "合作商类型",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "franchiseChannel",
    label: "实际加盟渠道",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "belongLineName",
    label: "所属线别",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "businessAreaName",
    label: "经营区域",
    fieldType: "Dialog",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "businessAreaId",
    label: "经营区域ID",
    fieldType: "Hidden",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "actualJoinAreaName",
    label: "实际加盟区域名称",
    fieldType: "Hidden",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "marketLevel",
    label: "市场等级",
    fieldType: "Hidden",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "businessLineAreaCode",
    label: "业务线区域代码",
    fieldType: "Hidden",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "franchiseType",
    label: "加盟类型",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "regionInfo.name",
    label: "欲加盟区域名称",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "regionInfo.type",
    label: "招商类型",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "regionInfo.province",
    label: "欲加盟城市",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "regionInfo.telephone",
    label: "招商座机",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "regionInfo.startDt",
    label: "招商开始日期",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "regionInfo.endDt",
    label: "招商结束日期",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "region"
  },
  {
    key: "performanceBondAmount",
    label: "应缴履约保证金金额(元)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: true,
    systemKey: true,
    group: "cost"
  },
  {
    key: "hasEarnestMoney",
    label: "是否已交保证金",
    fieldType: "Radio",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: true,
    systemKey: true,
    group: "cost"
  },
  {
    key: "intentDepositAmount",
    label: "实缴履约保证金金额(元)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "cost"
  },
  {
    key: "intentDepositAttment",
    label: "保证金金额收据",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "cost"
  },
  {
    key: "totalReceivedAmount",
    label: "已开收款金额(元)",
    fieldType: "Display",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "cost"
  },
  {
    key: "refundAmount",
    label: "退款金额",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "cost"
  },
  {
    key: "refundVoucherUrl",
    label: "退款支付凭证",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "cost"
  },
  {
    key: "totalRefundAmount",
    label: "已开退款金额(元)",
    fieldType: "Display",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "cost"
  },
  {
    key: "tkRemark",
    label: "退款说明",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "cost"
  },
  {
    key: "hasDecorationCompany",
    label: "是否装企公司",
    fieldType: "Radio",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "hasCompetitiveProductAgents",
    label: "是否竞品经销商",
    fieldType: "Radio",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "currentBrand",
    label: "当前经营品牌",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "currentCategory",
    label: "当前经营品类",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "customCooperateBrand",
    label: "定制合作品牌",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "cooperatePrice",
    label: "合作价格(元)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "currentShopArea",
    label: "当前经营店面面积(㎡)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "currentTurnover",
    label: "当前经营项目年度销售业绩(㎡)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "teamSituation",
    label: "团队情况",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "remark",
    label: "备注",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "companyName",
    label: "公司名称",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "companyAddress",
    label: "公司地址",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "companyModel",
    label: "公司经营模式",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "legalPersonName",
    label: "法人姓名",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "legalPersonRela",
    label: "与法人关系",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "stockRightRatio",
    label: "本人股权占比(%)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "businessAge",
    label: "经商年限",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "employeeNum",
    label: "员工数量",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "shopNum",
    label: "门店数量",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "shopAreaSum",
    label: "门店总面积(m²)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "shopAddress",
    label: "门店地址",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "shopRentSituation",
    label: "门店租赁情况",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "work"
  },
  {
    key: "previousYearTransferredSales",
    label: "上年度转让门店业绩",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "currentYearSalesAtTransfer",
    label: "截止转让时当年度业绩",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "localMarketAnalysis",
    label: "当地市场分析",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "previousYearGdpDesc",
    label: "上一年度GDP情况描述",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "previousYearPopulation",
    label: "上一年度人口数量",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "houseDeliveryDesc",
    label: "交房情况描述",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "shoppingMallDesc",
    label: "卖场情况描述",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "largeBusinessPerformance",
    label: "大商业绩情况",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "competitorLayoutAndSales",
    label: "竞品布局及业绩情况",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "localDecorationCompanies",
    label: "当地装修公司情况",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "decorationCompanyName",
    label: "装修公司名称",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "localRanking",
    label: "当地排名",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "completedHouseholds",
    label: "完工户数",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "storeArea",
    label: "店面面积(m²)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "averageOrderValue",
    label: "均单值（万元）",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "analysis"
  },
  {
    key: "companyApplication",
    label: "是否公司名义申请",
    fieldType: "Radio",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "plan"
  },
  {
    key: "applicationCompanyName",
    label: "申请公司名称",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "plan"
  },
  {
    key: "applicationCompanyEstablishmentDate",
    label: "公司成立时间",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "plan"
  },
  {
    key: "applicationCompanyAddress",
    label: "申请公司地址",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "plan"
  },
  {
    key: "franchiseMode",
    label: "加盟经营模式",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "plan"
  },
  {
    key: "cooperationPeopleCount",
    label: "合作人数",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "plan"
  },
  {
    key: "personalShareRatio",
    label: "本人持股比例(%)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "plan"
  },
  {
    key: "plannedInvestment",
    label: "计划投入资金(万元)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "plan"
  },
  {
    key: "annualSalesPlan",
    label: "年度销售计划(万元)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "plan"
  },
  {
    key: "voluntaryCompetitorTerminationDate",
    label: "自愿放弃竞品合作终止日期",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "plan"
  },
  {
    key: "cooperationSuccessDate",
    label: "合作成功日期",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "plan"
  },
  {
    key: "idCardFront",
    label: "身份证正面",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "idCardBack",
    label: "身份证反面",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "educationCertificate",
    label: "相关学历附件",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "personalAssetProof",
    label: "个人资产证明附件",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "creditReport",
    label: "信用报告附件",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "taxRecords",
    label: "税务记录附件",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "leaseContractOrPropertyProof",
    label: "店铺租赁合同/产权证明",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "businessLicense",
    label: "营业执照附件",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "franchiseeFairnessCommitment",
    label: "加盟类签订协议",
    fieldType: "FileList",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "otherSupportMaterialsInternal",
    label: "其他支持材料（内部提供）",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "exitAgreementUrl",
    label: "转让类签订协议",
    fieldType: "FileList",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "transferAgreementUrl",
    label: "转让协议",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "otherSupportMaterialsCustomer",
    label: "其他支持材料（客户提供）",
    fieldType: "Upload",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "attachments"
  },
  {
    key: "status",
    label: "跟进状态",
    fieldType: "Radio",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "follow"
  },
  {
    key: "recommendedFranchise",
    label: "是否为推荐加盟",
    fieldType: "Radio",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "n",
      COLLECT_PROCESS: "n",
      JOIN_PROCESS: "n"
    },
    required: true,
    systemKey: true,
    group: "recommender"
  },
  {
    key: "recommendationType",
    label: "推荐类型",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "n",
      COLLECT_PROCESS: "n",
      JOIN_PROCESS: "n"
    },
    required: false,
    systemKey: true,
    group: "recommender"
  },
  {
    key: "recommenderName",
    label: "推荐人姓名",
    fieldType: "UserSelector",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "n",
      COLLECT_PROCESS: "n",
      JOIN_PROCESS: "n"
    },
    required: false,
    systemKey: false,
    group: "recommender"
  },
  {
    key: "recommenderNo",
    label: "推荐人工号",
    fieldType: "Text",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "n",
      COLLECT_PROCESS: "n",
      JOIN_PROCESS: "n"
    },
    required: false,
    systemKey: true,
    group: "recommender"
  },
  {
    key: "recommenderPhone",
    label: "推荐人电话",
    fieldType: "Text",
    permission: {
      FORM: "w",
      COLLECT: "n",
      JOIN: "n",
      COLLECT_PROCESS: "n",
      JOIN_PROCESS: "n"
    },
    required: false,
    systemKey: true,
    group: "recommender"
  },
  {
    key: "calculateCommission",
    label: "是否核算招商提成",
    fieldType: "Radio",
    permission: {
      FORM: "n",
      COLLECT: "n",
      JOIN: "n",
      COLLECT_PROCESS: "n",
      JOIN_PROCESS: "n"
    },
    required: false,
    systemKey: true,
    group: "recommender"
  },
  {
    key: "gloveSampleTime",
    label: "首套下样时间",
    fieldType: "DateTime",
    permission: {
      FORM: "n",
      COLLECT: "n",
      JOIN: "n",
      COLLECT_PROCESS: "n",
      JOIN_PROCESS: "n"
    },
    required: false,
    systemKey: true,
    group: "recommender"
  },
  {
    key: "workBusinessHis.city",
    label: "公司所在城市",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "workBusinessHisSub"
  },
  {
    key: "workBusinessHis.scale",
    label: "公司经营规模",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "workBusinessHisSub"
  },
  {
    key: "workBusinessHis.startDate",
    label: "任职开始日期",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "workBusinessHisSub"
  },
  {
    key: "workBusinessHis.endDate",
    label: "任职结束日期",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "workBusinessHisSub"
  },
  {
    key: "workBusinessHis.yearsOfService",
    label: "任职年限",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "workBusinessHisSub"
  },
  {
    key: "workBusinessHis.position",
    label: "任职岗位",
    fieldType: "Input",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "workBusinessHisSub"
  },
  {
    key: "workBusinessHis.numberOfPeopleManaged",
    label: "管理人数",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "workBusinessHisSub"
  },
  {
    key: "workBusinessHis.jobDescription",
    label: "工作内容",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "workBusinessHisSub"
  },
  {
    key: "followRecordInfoList.followDt",
    label: "跟进日期",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "followRecordSub"
  },
  {
    key: "followRecordInfoList.type",
    label: "跟进形式",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "followRecordSub"
  },
  {
    key: "followRecordInfoList.situationDesc",
    label: "跟进情况描述",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "followRecordSub"
  },
  {
    key: "followRecordInfoList.nextStep",
    label: "下一步计划",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "followRecordSub"
  },
  {
    key: "followRecordInfoList.nextStepRemindDt",
    label: "下一步跟进计划提醒",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "followRecordSub"
  },
  {
    key: "followRecordInfoList.followPersonName",
    label: "跟进人姓名",
    fieldType: "Text",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "followRecordSub"
  },
  {
    key: "followRecordInfoList.followPersonNo",
    label: "跟进人工号",
    fieldType: "Text",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "followRecordSub"
  },
  {
    key: "followRecordInfoList.createDt",
    label: "跟进记录时间",
    fieldType: "DateTime",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "followRecordSub"
  },
  {
    key: "potentialStoreLayoutList.storeAddressCode",
    label: "店面地址",
    fieldType: "Cascading",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.detailedStoreAddress",
    label: "店面详细地址",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.renovationType",
    label: "整改类型",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.storeNature",
    label: "店面性质",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.oldStoreName",
    label: "承接老商店面名称",
    fieldType: "Textarea",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.storeChannel",
    label: "店面属性",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.storeType",
    label: "店面类型",
    fieldType: "Hidden",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: true,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.staffingRequirements",
    label: "人员配置要求",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.plannedStoreArea",
    label: "计划开店面积(m²)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.minStoreAreaRequirement",
    label: "最低店面面积要求(m²)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.openingOrRenovationDeadline",
    label: "开店/整改截止时间",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.displayDesignDeadline",
    label: "展示设计点将截止时间",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.sampleCompletionDeadline",
    label: "完成下样截止时间",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialStoreLayoutList.annualMinReturnTarget",
    label: "本年度最低回款目标(万元)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "storeLayoutSub"
  },
  {
    key: "potentialAdvertisingList.placementDeadline",
    label: "投放截止日期",
    fieldType: "Date",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "advertisingSub"
  },
  {
    key: "potentialAdvertisingList.minPlacementAmount",
    label: "投放最低金额(万元)",
    fieldType: "Number",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "advertisingSub"
  },
  {
    key: "potentialAdvertisingList.placementType",
    label: "投放类型",
    fieldType: "Select",
    permission: {
      FORM: "w",
      COLLECT: "w",
      JOIN: "w",
      COLLECT_PROCESS: "w",
      JOIN_PROCESS: "w"
    },
    required: false,
    systemKey: false,
    group: "advertisingSub"
  }
];
