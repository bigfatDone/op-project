import {
  COMPLETED,
  END,
  PROCESSING,
  START,
  TO_DO,
  DELAY,
  NOT_ARRIVED,
  PAUSE,
  TERMINATED
} from "@/components/assp/buildShopManage/ProjectDetailStatusProcess/constant";
import moment from "moment";

export const statusLabel = function(status) {
  switch (status) {
    case TO_DO:
      return "未开始";
    case START:
      return "开始";
    case END:
      return "结束";
    case PROCESSING:
    case PAUSE:
    case TERMINATED:
      return "进行中";
    case DELAY:
      return "已经逾期";
    case COMPLETED:
      return "已完成";
    default:
      return "";
  }
};
export const taskStatusLabel = function(status) {
  switch (status) {
    case TO_DO:
      return "未处理";
    case NOT_ARRIVED:
      return "未到达";
    case COMPLETED:
      return "已处理";
    default:
      return status;
  }
};

export const formatTime = function(date, type = "YYYY-MM-DD HH:mm:ss") {
  if (!date) return "";
  return moment(date).format(type);
};
