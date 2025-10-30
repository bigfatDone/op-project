export default {
  data() {
    return {
      classifyKeyList: [
        "OP-YG0",
        "OP-CG0",
        "OP-DJG1",
        "OP-OBN0",
        "OP-RZ0",
        "OB-OBL1",
        "OP-JSMC0",
        "OP-BNS0",
        "OP-YC0"
      ],
      paramsTypeList: [
        { label: "系统字段", value: "SYSTEM" },
        { label: "公共字段", value: "PUBLIC" },
        { label: "业务字段", value: "BUSINESS" }
      ],
      paramsTypeDic: {
        SYSTEM: "系统字段",
        PUBLIC: "公共字段",
        BUSINESS: "业务字段",
        INVESTMENT: "招商字段"
      },
      // 合作协力：EXTEND、承诺书：PROMISE
      templateTypeList: [
        { label: "合作协议", value: "CONTRACT_EXTEND" },
        { label: "对赌协议", value: "GAMBLE_AGREEMENT" },
        { label: "金钻协议", value: "GOLD_DIAMOND_AGREEMENT" },
        { label: "借款协议", value: "LOAN_AGREEMENT" },
        { label: "主体变更协议", value: "SUBJECT_CHANGE_AGREEMENT" },
        { label: "烈火计划协议", value: "BLAZING_PLAN_AGREEMENT" },
        { label: "商标授权书", value: "TRADEMARK_AUTHORIZATION" },
        { label: "函告", value: "NOTIFY" },
        { label: "加盟类协议", value: "PROMISE" },
        { label: "转让类协议", value: "TRANSFER" }
      ],
      eleTemplateTypeList: [
        { label: "合作协议", value: "CONTRACT_EXTEND" },
        { label: "对赌协议", value: "GAMBLE_AGREEMENT" },
        { label: "金钻协议", value: "GOLD_DIAMOND_AGREEMENT" },
        { label: "借款协议", value: "LOAN_AGREEMENT" },
        { label: "主体变更协议", value: "SUBJECT_CHANGE_AGREEMENT" },
        { label: "烈火计划协议", value: "BLAZING_PLAN_AGREEMENT" },
        { label: "商标授权书", value: "TRADEMARK_AUTHORIZATION" },
        { label: "函告", value: "NOTIFY" },
        { label: "转让类协议", value: "TRANSFER" }
      ],
      statusList: [
        { label: "已启用", value: "ACTIVATED" },
        { label: "已禁用", value: "DISABLE" },
        { label: "草稿中", value: "DRAFT" }
      ],
      statusDic: {
        ACTIVATED: "已启用",
        DISABLE: "已禁用",
        DRAFT: "草稿中"
      },
      deliverStatusList: [
        { label: "草稿中", value: "IN_DRAFT" },
        { label: "待发布", value: "TO_BE_PUBLISH" },
        { label: "发布终止", value: "PUBLISH_STOP" },
        { label: "发布中", value: "IN_PUBLISH" },
        { label: "已发布", value: "PUBLISHED" }
      ],
      deliverStatusDic: {
        IN_DRAFT: "草稿中",
        TO_BE_PUBLISH: "待发布",
        PUBLISH_STOP: "发布终止",
        IN_PUBLISH: "发布中",
        PUBLISHED: "已发布"
      },
      deliverFlowStatusList: [
        { label: "驳回", value: "REJECT" },
        { label: "审核中", value: "APPLYING" },
        { label: "办结", value: "END" },
        { label: "终止", value: "STOP" },
        { label: "异常", value: "ERROR", noShow: true },
        { label: "已删除", value: "DELETED", noShow: true }
      ],
      qzyhflList: [
        { name: "集团个人章", key: "GROUP_PERSION" },
        { name: "集团公司章", key: "GROUP_COMPANY" },
        { name: "经销商个人章", key: "DISTRIBUTORS_PERSION" },
        { name: "经销商机构章", key: "DISTRIBUTORS_COMPANY" }
      ],
      flowStatusList: [
        { label: "签署中", value: "SIGNING" },
        { label: "签署完成", value: "SIGNED" },
        { label: "已作废", value: "CANCEL" },
        { label: "已冻结", value: "FREEZE" },
        { label: "已拒签", value: "REJECT" },
        { label: "已过期", value: "EXPIRED" }
      ],
      flowStatusKeyList: [
        "SIGNING",
        "SIGNED",
        "CANCEL",
        "FREEZE",
        "REJECT",
        "EXPIRED"
      ],
      cancelFlowStatusList: [
        { label: "签署中", value: "SIGNING" },
        { label: "签署完成", value: "SIGNED" },
        { label: "已拒签", value: "REJECT" }
      ],
      cancelFlowStatusKeyList: ["SIGNING", "SIGNED", "REJECT"],
      myFlowStatusList: [
        { label: "待我签署", value: "NOT_PROCESS" },
        { label: "我签署的", value: "PROCESSED" },
        { label: "已作废的", value: "CANCEL" },
        { label: "被冻结的", value: "FREEZE" },
        { label: "已拒签", value: "REJECT" },
        { label: "已过期", value: "EXPIRED" }
      ],
      myFlowStatusKeyList: [
        "NOT_PROCESS",
        "PROCESSED",
        "FREEZE",
        "CANCEL",
        "REJECT",
        "EXPIRED"
      ],
      sendStatusList: [
        { label: "未发送", value: "NOT" },
        { label: "发送中", value: "SENDING" },
        { label: "发送成功", value: "SUCCESS" },
        { label: "发送失败", value: "FAILURE" },
        { label: "发送成功", value: "SENDED" },
        { label: "发送失败", value: "SENDFAIL" }
      ],
      sendStatusKeyList: ["NOT", "SENDING", "SUCCESS", "FAILURE"],
      flowStatusDicList: [
        { label: "草稿", value: 0 },
        { label: "签署中", value: 1 },
        { label: "签署完成", value: 2 },
        { label: "撤销", value: 3 },
        { label: "终止", value: 4 },
        { label: "过期", value: 5 },
        { label: "删除", value: 6 },
        { label: "拒签", value: 7 },
        { label: "已作废", value: 8 },
        { label: "已归档", value: 9 },
        { label: "预盖章", value: 10 }
      ],
      forzenStatusDicList: [
        { label: "正常", value: 0 },
        { label: "已冻结", value: 1 },
        { label: "已冻结", value: 2 }
      ],
      dataStatusList: [
        { label: "已上线", value: "UP" },
        { label: "已下线", value: "DOWN" }
      ],
      // 资料
      nodeList: [
        { label: "商场发起资料收集申请", value: "Activity_064vchw" },
        { label: "管理员审核", value: "Activity_1b45owo" }
      ]
    };
  },
  methods: {
    getListName(list, key, objKey, objNameKey) {
      let name = "";
      const nameObj = list.find(x => x[objKey] === key);
      if (nameObj) name = nameObj[objNameKey];
      return name;
    },
    getListKey(list, key, objKey, objNameKey) {
      console.log(list, key, objKey, objNameKey);
      let name = "";
      const nameObj = list.find(x => x[objNameKey] === key);
      if (nameObj) name = nameObj[objKey];
      return name;
    }
  }
};
