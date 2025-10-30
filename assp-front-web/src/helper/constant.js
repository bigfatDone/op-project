import { getOauth2AccessToken } from "./query";
export const imgExt = [
  "png",
  "jpg",
  "jpeg",
  "bmp",
  "gif",
  "webp",
  "svg",
  "tiff"
];
export const videoExt = ["mp4", "avi", "wmv", "mov"];
export function AuthParams() {
  return `AppCode=ASSP&SubAppCode=ASSPPC001&Oauth2-AccessToken=${getOauth2AccessToken()}`;
}

export const FLOW_CENTER_STATUS = {
  APPLYING: "审批中",
  REJECT: "驳回",
  ERROR: "异常",
  END: "办结",
  STOP: "终止"
};

export const FLOW_STATUS = {
  running: "运行中",
  end: "结束",
  back: "驳回",
  backToStart: "驳回到发起人",
  // revoke: "撤回",
  // revokeToStart: "撤回到发起人",
  manualend: "终止"
  // adminmanualend: "管理员结束"
};
export const ERROR_TYPE_NAME = {
  BPM_ERROR: "BPM异常",
  AMOUNT_WARNING: "金额提醒",
  SYSTEM_ERROR: "系统流转异常"
};
export const ERROR_TYPE = {
  BPM_ERROR: "BPM_ERROR",
  AMOUNT_WARNING: "AMOUNT_WARNING",
  SYSTEM_ERROR: "SYSTEM_ERROR"
};

export const BUTIE_TYPE = {
  4: "广告补贴",
  9: "装修/样品补贴",
  10: "卖场补贴",
  11: "通用补贴(集团)",
  12: "通用补贴(经销商)",
  13: "调整补贴",
  14: "特批申请"
};

export const SUBSIDY_TYPE_LIST = Object.entries(BUTIE_TYPE).map(
  ([key, value]) => {
    return {
      value: key.toString(),
      label: value
    };
  }
);
export const BPM_ORDER_STATUS = [
  {
    key: -2,
    value: "转账错误"
  },
  {
    key: -1,
    value: "关闭"
  },
  {
    key: 0,
    value: "转账单创建"
  },
  {
    key: 1,
    value: "转账中"
  },
  {
    key: 2,
    value: "转账成功"
  },
  {
    key: 3,
    value: "业务处理完成"
  },
  {
    key: 4,
    value: "已撤单"
  }
];
export const BPM_STATUS = ["-", "未同步", "成功", "失败"];

export const ALL_FLOW_STATUS = {
  START: "流程开始",
  SUBMIT: "申请人提交",
  APPLYING: "审批中",
  APPLY: "审批通过",
  SIGNED: "组任务签收",
  UNSIGNED: "组任务退回",
  REJECT: "节点驳回",
  STOP: "节点终止",
  DELEGATE: "委派", //是工作流提供的一套标准流程 如果A委派任务给B,其流程流转将会是: ' A->B->A',
  AGENT: "转办", // 当前任务处理人无法处理该任务 需他人代理的时候的类型 与委派不同 代办完成后的任务 将不会流转回发起代办的人
  TOREAD: "传阅",
  TOREAD_REPLY: "传阅回复",
  NOT_CREATE_YET: "未产生过任务",
  END: "结束",
  COMMUNICATION_START: "发起沟通",
  COMMUNICATION: "沟通",
  COMMUNICATION_CANCEL: "沟通被取消",
  COMMUNICATION_REPLY: "沟通回复",
  COMMUNICATING: "沟通中",
  COMMUNICATION_REJECT: "沟通取消",
  COUNTERSIGN: "会签",
  ADD_MULTI_INSTANCE: "发起加签",
  MULTI_INSTANCE_PASSED: "赞成会签",
  MULTI_INSTANCE_REJECT: "反对会签"
};

export const classifySort = ["OP-YG0", "OP-CG0", "OP-DJG1"];
