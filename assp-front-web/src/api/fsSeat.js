import req from "@/request.js";

export default {
  // ASSP管理端：飞书席位管理列表页
  getSeatList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/ucenter/fs/seat/manage/page`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  // ASSP管理端：飞书席位管理列表（导出）
  exportSeat(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + `/ucenter/fs/seat/manage/export`,
          params,
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 席位总览
  getOverview(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/ucenter/fs/seat/overview`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  // 已分配席位明细
  getAllocationPage(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/ucenter/fs/seat/allocation/page`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  // 批量席位分配
  getAllocation(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/ucenter/fs/seat/allocate`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(rep.data);
          } else {
            reject(rep.data);
          }
        });
    });
  },
  // 席位分配变更
  getAllocationChange(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/ucenter/fs/seat/allocation/change`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(rep);
          } else {
            reject(rep);
          }
        });
    });
  },
  // 席位分配启用
  getAllocationEnable(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/ucenter/fs/seat/allocation/enable`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(rep);
          } else {
            reject(rep);
          }
        });
    });
  },
  // 席位分配禁用
  getAllocationDisable(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/ucenter/fs/seat/allocation/disable`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(rep);
          } else {
            reject(rep);
          }
        });
    });
  },
  // 离职席位
  getAllocationLeave(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/ucenter/fs/seat/allocation/leave`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(rep);
          } else {
            reject(rep);
          }
        });
    });
  },
  // 恢复成员
  getAllocationRecovered(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/ucenter/fs/seat/allocation/recovered`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  // 未分配席位
  getNotAllocation(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/ucenter/fs/seat/allocation/pageNotAllocate`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  },
  // 同步飞书申请流程BPM
  getSyncBpm(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/ucenter/fs/allocateSeatBpm/sync`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(rep);
          } else {
            reject(rep);
          }
        });
    });
  },
  // 初始化飞书席位申请
  initSeatApply(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/ucenter/fs/seat/management/init`, params)
        .then(rep => {
          const { data, status } = rep.data;
          if (status) {
            resolve(rep);
          } else {
            reject(rep);
          }
        });
    });
  }
};
