import req from "@/request.js";

const portal = req.getContext().portal;
export default {
  djCheck(params) {
    return new Promise((resolve, reject) => {
      req.get(portal + "/assp/djsInfo/v1/djCheck", params).then(res => {
        if (res.status === 200) {
          resolve(res.data);
        }
      });
    });
  },
  getDjsInfo(params) {
    return new Promise((resolve, reject) => {
      req.get(portal + "/assp/djsInfo/v1/getJson", params).then(res => {
        if (res.status === 200) {
          resolve(res.data);
        }
      });
    });
  },
  saveDjsComment(params) {
    return new Promise((resolve, reject) => {
      req.post(portal + "/assp/djsComment/v1/save", params).then(res => {
        if (res.status === 200) {
          resolve(res.data);
        }
      });
    });
  },
  // 导出商场评价查询
  djsCommentExport(data) {
    return req.post(portal + "/assp/djsComment/v1/export", data, "blob");
  },
  // 根据点将师id和项目上线状态查询服务项目
  djsServiceProject(params) {
    return new Promise((resolve, reject) => {
      req
        .post(portal + "/assp/serviceProject/v1/listJson", params)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  // 查询商场二部项目制点将是否有第三节点订单
  async hasFlowByNodeId(orgNo) {
    const res = await req.get("${portal}/assp/djApplyBase/v1/hasFlowByNodeId", {
      businessOnlineId: "OP-CG0",
      djType: "XMZDJ",
      nodeId: "UserTask3",
      orgNo
    });
    return res.data && res.data.data ? true : false;
  }
};
