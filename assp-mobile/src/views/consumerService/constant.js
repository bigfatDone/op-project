export const PostSales = [
  {
    label: "未及时回复",
    value: "NO_REPLY",
    key: "timeoutReplyCount",
    tabIndex: 1,
    color: "linear-gradient(120deg, #f093fb 0%, #f5576c 100%)",
    count: 0
  },
  {
    label: "未及时解决",
    value: "NO_PROCESS",
    key: "timeoutResolutionCount",
    tabIndex: 2,
    color:
      "linear-gradient(to right, #ff8177 0%, #ff867a 0%, #ff8c7f 21%, #f99185 52%, #cf556c 78%, #b12a5b 100%)",
    count: 0
  },
  {
    label: "未回复",
    value: "NOT_REPLY",
    key: "notReplyCount",
    tabIndex: 3,
    color: "linear-gradient(45deg, #ff9a9e 0%, #fad0c4 99%, #fad0c4 100%)",
    count: 0
  },
  {
    label: "未解决",
    value: "REPLIED",
    key: "repliedCount",
    color: "linear-gradient(to top, #a8edea 0%, #fed6e3 100%)",
    count: 0
  },
  {
    label: "客户已投诉",
    value: ["C_UPGRADE"],
    key: "customerComplaintCount",
    tabIndex: 4,
    color: "linear-gradient(to top, #f77062 0%, #fe5196 100%)",
    count: 0
  },
  {
    label: "待评价",
    value: "BE_EVALUATED",
    key: "beEvaluatedCount",
    color: "linear-gradient(to right, #4facfe 0%, #00f2fe 100%)",
    count: 0
  },
  {
    label: "已完结",
    value: "FINISHED",
    key: "finishedCount",
    color: "linear-gradient(120deg, #d4fc79 0%, #96e6a1 100%)",
    count: 0
  },
  {
    label: "全部售服单",
    value: "",
    key: "allCount",
    tabIndex: 0,
    color: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
    count: 0
  }
];

export const Complaint = [
  {
    code: "noHeadIsCommunicateNum",
    label: "未及时回复",
    value: 0,
    color: "linear-gradient(120deg, #f093fb 0%, #f5576c 100%)"
  },
  {
    code: "noIsSolveNum",
    label: "未及时解决",
    value: 0,
    color:
      "linear-gradient(to right, #ff8177 0%, #ff867a 0%, #ff8c7f 21%, #f99185 52%, #cf556c 78%, #b12a5b 100%)"
  },
  {
    code: "noReplyNum",
    label: "未回复",
    value: 0,
    color: "linear-gradient(to top, #a8edea 0%, #fed6e3 100%)"
  },
  {
    code: "noReviewNum",
    label: "未查阅",
    value: 0,
    color: "linear-gradient(45deg, #ff9a9e 0%, #fad0c4 99%, #fad0c4 100%)"
  },
  {
    code: "noSolveNum",
    label: "未解决",
    value: 0,
    color: "linear-gradient(to right, #4facfe 0%, #00f2fe 100%)"
  },
  {
    code: "noEndNum",
    label: "未完结",
    value: 0,
    color: "linear-gradient(120deg, #d4fc79 0%, #96e6a1 100%)"
  },
  {
    code: "noSatisfiedNum",
    label: "不满意工单",
    value: 0,
    color: "linear-gradient(to top, #f77062 0%, #fe5196 100%)"
  },
  {
    code: "allWorkNum",
    label: "全部工单",
    value: 0,
    color: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)"
  }
];
export const TabList = [
  {
    label: "全部",
    value: "",
    key: "all"
  },
  {
    label: "未及时回复",
    value: true,
    key: "timeoutReply"
  },
  {
    label: "未及时解决",
    value: true,
    key: "timeoutResolution"
  },
  {
    label: "未回复",
    value: "NOT_REPLY",
    key: "orderStatus"
  },
  {
    label: "未解决",
    value: "REPLIED",
    key: "orderStatus"
  },
  {
    label: "客户已投诉",
    value: ["C_UPGRADE"],
    key: "insideGroupUpgradeIdentify"
  }
];

export const otherCategoryText = {
  ZNMT: "智能马桶",
  CDBH: "百货电器",
  WYBZP: "卫浴标准品",
  ZNJJYZM: "智能家居与照明"
};

export const orderStatusOptions = [
  {
    label: "未回复",
    value: "NOT_REPLY"
  },
  {
    label: "未解决",
    value: "REPLIED"
  },
  {
    label: "待评价",
    value: "BE_EVALUATED"
  },
  {
    label: "已取消",
    value: "CANCELED"
  },
  {
    label: "已完结",
    value: "FINISHED"
  },
  {
    label: "终止",
    value: "TERMINATION"
  }
];
