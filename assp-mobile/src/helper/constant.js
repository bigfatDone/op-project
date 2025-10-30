import { getToken } from "./url";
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
export const AuthParams = `AppCode=ASSP&SubAppCode=ASSPAP002&Oauth2-AccessToken=${getToken()}`;
export const FLOW_CENTER_STATUS = {
  APPLYING: "审批中",
  REJECT: "驳回",
  ERROR: "异常",
  END: "办结",
  STOP: "终止"
};
export const BUSINESS_TYPE = {
  1: "营销补贴",
  2: "申报填报",
  3: "稽核填报",
  4: "广告补贴",
  5: "装修补贴",
  6: "促销物料",
  7: "样品补贴",
  8: "其他补贴",
  9: "装修/样品补贴",
  10: "卖场补贴",
  11: "通用补贴(集团)",
  12: "通用补贴(经销商)",
  13: "调整补贴",
  14: "特批申请"
};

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

export const BPM_STATUS = ["-", "未同步", "成功", "失败"];

export const CLASSIFY_SORT = ["OP-YG0", "OP-CG0", "OP-DJG1"];
