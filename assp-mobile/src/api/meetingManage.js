import req from "@/request.js";

const portal = req.getContext().portal;
export default {
  // 衣柜报名---根据条件查询会议
  getMeetingListPC(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(portal + "/assp/meetingInfo/v1/listJson", queryFilter)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  // 衣柜报名---app根据条件查询会议
  getMeetingList(queryFilter) {
    return new Promise((resolve, reject) => {
      req.post(portal + "/assp/meetingInfo/v1/list", queryFilter).then(res => {
        if (res.status === 200) {
          resolve(res.data);
        }
      });
    });
  },
  // 衣柜报名---会议详情
  getMeetingDetail(queryFilter) {
    let paramArr = [];
    for (const key in queryFilter) {
      if (queryFilter[key] !== "") {
        paramArr.push(`${key}=${queryFilter[key]}`);
      }
    }
    return new Promise((resolve, reject) => {
      req
        .get(portal + "/assp/meetingInfo/v1/getJson?" + paramArr.join("&"))
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  // 衣柜报名---活动人员列表
  getOrganizersList(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(portal + "/assp/meetingApplyBase/v1/listJson", queryFilter)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  // 修改人员基本信息的状态
  updateOneColumn(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(portal + "/assp/meetingApplyBase/v1/updateOneColumn", queryFilter)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  //根据isntId查找表单数据andBo
  getInstFormAndBO(data, cb) {
    if (data.instId) {
      return new Promise((resolve, reject) => {
        req
          .get(
            portal +
            `/runtime/instance/v1/getMobileInstFormAndBO?proInstId=` +
            data.instId +
            "&nodeId=" +
            (data.nodeId || "") +
            "&includData=true&getStartForm=true&getStartForm=" +
            (data.getStartForm || false)
          )
          .then(response => {
            // cb(response.data);
            if (response.data) {
              resolve(response.data);
            }
          });
      });
    }
  },
  //获取审批记录
  getOpinionsById(instId) {
    return new Promise((resolve, reject) => {
      req
        .get(
          portal +
          "/runtime/instance/v1/instanceFlowOpinions?instId=" +
          instId.instId
        )
        .then(response => {
          if (response.data) {
            resolve(response.data);
          }
        });
    });
  },
  // 获取微信验签
  getJsApiSignature(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/appcenter/anonymous/wx/mp/createJsApiSignature",
          queryFilter
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  }
};
