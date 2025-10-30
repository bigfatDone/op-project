import req from "@/request.js";
export default {
  djBpmAdjustListJson(params) {
    return new Promise((resolve, reject) => {
      req.post("${portal}/assp/djBpmAdjust/v1/listJson", params).then(rep => {
        const { data, status } = rep.data || {};
        if (status) {
          resolve(data);
        } else {
          reject(data);
        }
      });
    });
  },
  djBpmAdjustDetailListJson(params) {
    return new Promise((resolve, reject) => {
      req
        .post("${portal}/assp/djBpmAdjustDetail/v1/listJson", params)
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  djBpmCostDetailListJson(params) {
    return new Promise((resolve, reject) => {
      req
        .post("${portal}/assp/djCostBpmInfo/v1/detailList", params)
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  djBpmAdjustSyncBpmAdjust(params) {
    return new Promise((resolve, reject) => {
      req
        .post("${portal}/assp/djBpmAdjust/v1/syncBpmAdjust", params)
        .then(rep => {
          const data = rep.data || {};
          resolve(data);
        });
    });
  },
  // oa调整单同步
  manualSyncCostToOa(params) {
    return new Promise((resolve, reject) => {
      req.get("${portal}/assp/djCostAdjust/manualSyncCostToOa", params).then(rep => {
        const { data, status } = rep || {};
        if (status) {
          resolve(data);
        } else {
          reject(data);
        }
      });
    });
  },
};
