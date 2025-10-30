import req from "@/request.js";
const uc = req.getContext().uc;
const ucenterapi = req.getContext().ucenterapi;
export default {
  getCurrent(cb) {
    req.post(uc + `/api/user/v1/user/getByAccount`).then(rep => {
      cb(rep);
    });
  },
  getUserByAccount(account, cb) {
    req
      .post(uc + `/api/user/v1/user/getDetailByAccountOrId?account=${account}`)
      .then(rep => {
        cb(rep.data);
      });
  },
  // 获取uc用户权限信息
  getUserMenuListByUserId(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(ucenterapi + "/internal/menu/getMenuListByUserId", queryFilter)
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  // 根据个人信息获取uc菜单包含默认角色
  getMenuByCurrentUser(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.context.portal + "/sys/sysMenu/v1/getMenuByCurrentUser",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 获取uc用户权限信息
  checkUserMenuToPost(option) {
    return new Promise((resolve, reject) => {
      req
        .post(ucenterapi + "/internal/menu/checkUserMenuToPost", option)
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  // 获取uc用户权限信息
  getUserPositionList(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          ucenterapi + "/uc/internal/position/getPositionListByUserId",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  // 获取uc用户角色信息
  getUserAllInfo(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            "/ucenter/api/ucenter/user/getAllMessageListToUser.json",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  loadCurrentUser() {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.context.portal + `/assp/ucenterController/v1/getCurrentUser`
        )
        .then(
          response => {
            resolve(response.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },
  getUserBelongClassify() {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.context.portal +
            `/assp/ucenterController/v1/getUserBelongClassify`
        )
        .then(
          response => {
            resolve(response.data);
          },
          error => {
            reject(error);
          }
        );
    });
  },
  authentication(principal, cb, errorCb) {
    req
      .post(uc + `/auth`, {
        username: principal.account,
        password: principal.password
      })
      .then(function(rep) {
        cb(rep.data);
      })
      .catch(function(error) {
        errorCb(error.message);
      });
  },

  basicSso(token, cb, errorCb) {
    req
      .get(uc + `/sso/auth?code=${token}&service=s`)
      .then(function(rep) {
        cb(rep.data);
      })
      .catch(function(error) {
        errorCb(error.message);
      });
  },

  modifyPwd(data, cb) {
    req.post(uc + `/api/user/v1/user/changUserPsd`, data).then(rep => {
      cb(rep.data);
    });
  },

  getAllDimension(cb, errorCb) {
    req
      .get(uc + "/api/demension/v1/dems/getAll")
      .then(function(rep) {
        cb(rep.data);
      })
      .catch(function(error) {
        errorCb && errorCb(error.message);
      });
  },

  getOrgsByDemension(demensionId, cb, errorCb) {
    req
      .post(uc + "/api/org/v1/orgs/getByParentAndDem", {
        demId: demensionId
      })
      .then(function(rep) {
        cb(rep.data);
      })
      .catch(function(error) {
        errorCb && errorCb(error.message);
      });
  },

  getOrgsByParentIdAndDemension(parentId, demensionId, cb, errorCb) {
    req
      .post(uc + "/api/org/v1/orgs/getByParentAndDem", {
        demId: demensionId,
        parentId: parentId
      })
      .then(function(rep) {
        cb(rep.data);
      })
      .catch(function(error) {
        errorCb && errorCb(error.message);
      });
  },

  getUsersByOrgId(queryFilter, cb, errorCb) {
    req
      .post(uc + "/api/user/v1/users/queryByType", queryFilter)
      .then(function(rep) {
        cb(rep);
      })
      .catch(function(error) {
        errorCb && errorCb(error.message);
      });
  },

  getCurrentOrg(cb) {
    req.get(uc + `/api/org/v1/org/getOrgMaster`).then(rep => {
      cb(rep);
    });
  },

  queryOrgByFilter(queryFilter, cb, errorCb) {
    req
      .post(uc + "/api/org/v1/orgs/getOrgPage", queryFilter)
      .then(function(rep) {
        cb(rep);
      })
      .catch(function(error) {
        errorCb && errorCb(error.message);
      });
  },
  getOrgPostPage(queryFilter, cb, errorCb) {
    req
      .post("/api/org/v1/orgPosts/getOrgPostPage", queryFilter)
      .then(function(rep) {
        cb(rep);
      })
      .catch(function(error) {
        errorCb && errorCb(error.message);
      });
  },
  getRolePage(queryFilter, cb, errorCb) {
    req
      .post("/api/role/v1/roles/getRolePage", queryFilter)
      .then(function(rep) {
        cb(rep);
      })
      .catch(function(error) {
        errorCb && errorCb(error.message);
      });
  },
  getJobPage(queryFilter, cb, errorCb) {
    req
      .post("/api/job/v1/jobs/getJobPage", queryFilter)
      .then(function(rep) {
        cb(rep);
      })
      .catch(function(error) {
        errorCb && errorCb(error.message);
      });
  },
  //查询维度列表
  getDemPage(queryFilter, cb, errorCb) {
    req
      .post(uc + "/api/demension/v1/dems/getDemListAll", queryFilter)
      .then(function(rep) {
        cb(rep);
      })
      .catch(function(error) {
        errorCb && errorCb(error.message);
      });
  },
  // 获取线别树
  getLineTreeList(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          req.getContext().ucenterapi + "/internal/line/getLineTreeList",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  getOrgBelongMarketClassifyByOrgId(queryFilter) {
    return new Promise(resolve => {
      req
        .get(
          req.getContext().ucenterapi +
            "/internal/org/getOrgBelongMarketClassifyByOrgId?orgId=" +
            queryFilter.orgId
        )
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  selectDictListByType(queryFilter) {
    return new Promise(resolve => {
      req
        .get(
          req.getContext().ucenterapi +
            "/internal/dict/selectDictListByType?type=" +
            queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getUcDic(codes, cb, errorCb) {
    return new Promise(resolve => {
      req
        .post(
          req.getContext().ucenterapi + "/internal/dict/getDictListByConToPost",
          {
            dictTypeList: codes
          }
        )
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  getVerifyCode(queryFilter) {
    return new Promise(resolve => {
      req
        .get(window.apiageway + "/oauth/sendVerifyCode", queryFilter)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  identityProxyLogin(queryFilter) {
    return new Promise(resolve => {
      req
        .post(
          window.apiageway + "/oauth/identityProxy/login",
          { ...queryFilter, userQsStringufy: true },
          null,
          {
            "Content-Type": "application/x-www-form-urlencoded"
          }
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getCurrentUserInfo(queryFilter) {
    return new Promise(resolve => {
      req
        .get(window.apiageway + "/user/getCurrentUser", queryFilter)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 根据 行政区划Pid 获取行政区划信息列表
  getRegionListByPid(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          ucenterapi +
            "/anonymous/internal/region/getRegionListByPidToAnonymous",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 根据orgNo获取商场信息
  getSelectOrgById(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(ucenterapi + "/internal/org/selectOrgById", queryFilter)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 商场经营权信息- 拓展 (过滤淘汰数据)
  selectOrgManageRightInfoListByCon(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(
          ucenterapi + "/internal/marketManageRightExpand/page",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  }
};
