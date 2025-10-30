/**
 * 会议管理API
 */
import req from "@/request.js";

const meetingManage = req.getContext().bpmRunTime;
export default {
  listJson(data) {
    return req.post(meetingManage + "/assp/meetingInfo/v1/listJson", data); //会议列表
  },
  save(data) {
    return req.post(meetingManage + "/assp/meetingInfo/v1/save", data); //创建，编辑会议
  },
  publishById(data) {
    return req.get(meetingManage + "/assp/meetingInfo/v1/publishById", data); //发布会议
  },
  showById(data) {
    return req.get(meetingManage + "/assp/meetingInfo/v1/showById", data); //发布会议
  },
  getJson(data) {
    return req.get(meetingManage + "/assp/meetingInfo/v1/getJson", data); //发布会议
  },
  personLists(data) {
    return req.post(meetingManage + "/assp/meetingApplyBase/v1/listJson", data); //会议人员列表
  },
  updateOneColumn(data) {
    return req.post(
      meetingManage + "/assp/meetingApplyBase/v1/updateOneColumn", //变更状态
      data
    );
  },
  remove(data) {
    return req.remove(meetingManage + "/assp/meetingApplyBase/v1/remove", data); //删除报名人员
  },
  //删除报名人员
  doEndProcessByIdList(data) {
    return req.post(
      meetingManage + "/runtime/instance/v1/doEndProcessByIdList",
      data
    );
  },
  //活动人员导出
  excelExport(data) {
    return req.post(
      meetingManage + "/assp/meetingApplyBase/v1/excelExport",
      data,
      "blob"
    );
  },
  // 会议人员列表（根据登陆人的事业部自动过滤）
  pageList(data) {
    return req.post(meetingManage + "/assp/meetingApplyBase/v1/pageList", data);
  }
};
