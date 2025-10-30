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
        if (
          error.response &&
          error.response.data &&
          error.response.data.message
        ) {
          errorCb(error.response.data.message);
        } else {
          errorCb(error.message);
        }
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
  // 获取集团用户
  getUserInfoPageListByCon(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          ucenterapi + "/uc/internal/user/getUserInfoPageListByCon",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  // 获取账号信息列表
  selectAccountListByIdList(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(
          ucenterapi + "/internal/account/selectAccountListByIdList",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 获取所有经销商用户
  getAllUserInfoPageListByCon(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          ucenterapi + "/uc/internal/user/getAllUserInfoPageListByCon",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  // 获取商场列表
  getMarketPageListByCon(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(
          ucenterapi + "/internal/org/getOrgPageListByConToPost",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  // 根据事业部获取线别
  getMarketAllLineConfigureListByCon(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          ucenterapi +
            "/internal/line/getLineTreeListByOrgBelongMarketClassify",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  // 获取品牌品类组合
  getDictHierarchyTreeListByBrandAndCategory(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          ucenterapi +
            "/internal/dict/getDictHierarchyTreeListByBrandAndCategory",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  // 获取线别树
  getLineTreeList(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(ucenterapi + "/internal/line/selectLineTreeList", queryFilter)
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  getUcDic(codes) {
    return new Promise((resolve, reject) => {
      req
        .post(ucenterapi + "/internal/dict/getDictListByConToPost", {
          dictTypeList: codes
        })
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  // 获取整改类型，卖场类型
  selectDictListByType(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(ucenterapi + "/internal/dict/selectDictListByType", queryFilter)
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  getShopList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(ucenterapi + "/internal/shop/getShopPageListByConToPost", params)
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  // 获取线别和经销部
  selectLineListByCon(params) {
    return new Promise((resolve, reject) => {
      req
        .post(ucenterapi + "/internal/line/selectLineListByCon", params)
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  // 获取uc个人完整权限角色
  getCurrentUser(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(ucenterapi + "/internal/common/getCurrentUser", queryFilter)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 集团内部组织架构树
  getOppeinTree(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          ucenterapi +
            "/uc/internal/department/getOrganizationalStructureTreeToMTDSByOrgType",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 修改uc字典
  updateDictInfo(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/ucenter/api/ucenter/dict/updateDictInfo",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 获取商场组织列表
  selectOrgRightPageListByCon(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(
          ucenterapi + "/internal/org/selectOrgRightPageListByCon",
          queryFilter
        )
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
  },
  // 根据 行政区划Pid 获取行政区划信息列表
  getRegionListByPid(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(ucenterapi + "/internal/region/getRegionListByPid", queryFilter)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 获取商场状态
  getMarketStatus(queryFilter) {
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
  // 获取商场经营权
  getMarketRightInfo(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            "/ucenter/api/user/market/getMarketManageRightInfoList.json",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 根据角色code平台code获取用户
  getUserListByRoleCode(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(ucenterapi + "/internal/user/getUserListByRoleCode", queryFilter)
        .then(res => {
          if (res.status) {
            resolve(res.data.data);
          }
        });
    });
  },
  // 根据账号id获取教育记录
  getAccountEducationExperienceList(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(
          ucenterapi + "/uc/internal/user/accountEducationExperience/list",
          queryFilter
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 获取经营区域列表
  getMarketManageAreaPageListByCon(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/ucenter/api/user/marketManageArea/getMarketManageAreaPageListByCon.json",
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
