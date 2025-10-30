import req from "@/request.js";

const portal = req.getContext().portal;
export default {
  removeById(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .remove(portal + "/assp/meetingInfo/v1/removeById", queryFilter)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  getMeetingList(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(portal + "/assp/meetingInfo/v1/listJson", queryFilter)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  }
};
