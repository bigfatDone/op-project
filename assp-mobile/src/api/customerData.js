import req from "@/request.js";

const infoFeedback = window.apiageway + "/comprehensive";
export default {
  //根据流程实例id查询电子签名id
  getElecSignId(procInstId) {
    return req.get(
      infoFeedback + `/surveyDataRights/${procInstId}/getElecSignId`
    );
  }
};
