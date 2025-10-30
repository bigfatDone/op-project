/**
 * 短信管理API
 */
import req from "@/request.js";

const shortMessageManage = req.getContext().bpmRunTime;
export default {
  //获取短信模板(分页)
  listJson(data) {
    return req.post(
      shortMessageManage + "/assp/messageTemplate/v1/listJson",
      data
    );
  },
  //获取短信模板（不分页）
  list(data) {
    return req.post(shortMessageManage + "/assp/messageTemplate/v1/list", data);
  },
  // 短信记录
  messageApplyList(data) {
    return req.post(
      shortMessageManage + "/assp/messageApplyBase/v1/listJson",
      data
    );
  },
  // 短信发送情况
  listCriteriaQuery(data) {
    return req.post(
      window.apiageway + "/msgcenter/sms/callback/listCriteriaQuery",
      data
    );
  },
  // 短信中心模板库
  pageFind(data) {
    return req.post(
      window.apiageway + "/msgcenter/messageTemplate/pageFindByCriteria",
      data
    );
  },
  //新建业务模板
  save(data) {
    return req.post(shortMessageManage + "/assp/messageTemplate/v1/save", data);
  },
  // 删除业务模板
  remove(data) {
    return req.remove(
      shortMessageManage + "/assp/messageTemplate/v1/remove",
      data
    );
  },
  // 数据模板选择列表
  varList(data) {
    return req.post(shortMessageManage + "/bo/def/v1/list", data);
  },
  // 获取变量列表
  varGetJson(data) {
    return req.get(shortMessageManage + "/bo/def/v1/getJson", data);
  },
  // 添加消息中心模板
  create(data) {
    return req.post(
      window.apiageway + "/msgcenter/messageTemplate/create",
      data
    );
  }
};
