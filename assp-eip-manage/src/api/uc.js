import req from "@/request.js";
import utils from "hotent-ui/src/utils.js";
import { Promise } from "q";

const uc = req.getContext().uc;
const portal = req.getContext().portal;
const ucenterapi = req.getContext().ucenterapi;
export default {
  // 根据个人信息获取uc菜单包含默认角色
  getMenuByCurrentUser(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .get(
          `${window.context.portal}/sys/sysMenu/v1/getMenuByCurrentUser?roleCode=${queryFilter.roleCode}&menuPlatformType=${queryFilter.menuPlatformType}`
        )
        .then(res => {
          console.log(res);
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
  getRolePage(param) {
    return new Promise((resolve, reject) => {
      //  /api/role/v1/roles/getRolePage
      req.post(portal + "/assp/ucenterController/v1/assproles", param).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
    // return roleData.getRolePageJson(param);
  },
  getUserPage(param) {
    return new Promise((resolve, reject) => {
      req.post(uc + "/api/user/v1/users/listJson", param).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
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
      .get(`/sso/auth?code=${token}&service=s`)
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

  getAllDimension() {
    return new Promise((resolve, reject) => {
      req
        .get(`${uc}/api/demension/v1/dems/getAll`)
        .then(function(rep) {
          resolve(rep.data);
        })
        .catch(function(error) {
          reject(error.message);
        });
    });
  },

  getOrgsByDemension(demensionId, cb, errorCb) {
    req
      .post(uc + "/api/org/v1/orgs/getByParentAndDem", {
        demId: demensionId
      })
      .then(function(rep) {
        cb(utils.tile2nest(rep.data));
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

  getUsersByOrgId(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(`${uc}/api/user/v1/users/queryByType`, queryFilter)
        .then(function(rep) {
          resolve(rep.data);
        })
        .catch(function(error) {
          reject(error.message);
        });
    });
  },

  getCurrentOrg(cb) {
    req.get(uc + `/api/org/v1/org/getOrgMaster`).then(rep => {
      cb(rep);
    });
  },

  queryOrgByFilter(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(uc + "/api/org/v1/orgs/getOrgPage", queryFilter)
        .then(function(response) {
          resolve(response.data);
        })
        .catch(function(error) {
          reject(error);
        });
    });
  },
  getOrgPostPage(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(uc + "/api/org/v1/orgPosts/getOrgPostPage", queryFilter)
        .then(response => {
          resolve(response.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  getJobPage(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(uc + "/api/job/v1/jobs/getJobPage", queryFilter)
        .then(response => {
          resolve(response.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  // 查询维度列表
  getDemPage(queryFilter) {
    return new Promise((resolve, reject) => {
      req
        .post(uc + "/api/demension/v1/dems/getDemListAll", queryFilter)
        .then(function(response) {
          resolve(response.data);
        })
        .catch(function(error) {
          reject(error);
        });
    });
  },
  getRoleUsers(roleCode, queryFilter) {
    return new Promise((resovle, reject) => {
      req
        .request({
          url: `${uc}/api/role/v1/role/getRoleUsers`,
          data: queryFilter,
          method: "POST",
          params: { code: roleCode },
          dataType: "json"
        })
        .then(function(rep) {
          resovle(rep.data);
        })
        .catch(function(error) {
          reject(error.message);
        });
    });
  },
  saveUserRole(params) {
    return new Promise((resovle, reject) => {
      req
        .request({
          url: `${uc}/api/role/v1/roleUser/saveUserRole`,
          method: "POST",
          params: params,
          dataType: "json"
        })
        .then(function(rep) {
          resovle(rep.data);
        })
        .catch(function(error) {
          reject(error.message);
        });
    });
  },
  fileUpload(param) {
    //文件上传
    return new Promise((resolve, reject) => {
      req.post(portal + "/system/file/v1/fileUpload", param).then(response => {
        resolve(response.data);
      }),
        error => {
          reject(error);
        };
    });
  },
  getUser(param) {
    return new Promise((resolve, reject) => {
      req
        .post(uc + `/api/user/v1/user/getDetailByAccountOrId?account=${param}`)
        .then(rep => {
          if (
            rep.data.user.photo &&
            rep.data.user.photo.indexOf("img/defaultPhoto") < 0
          ) {
            rep.data.user.photo = portal + rep.data.user.photo;
          }
          resolve(rep.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  getUserOrgPage(param) {
    return new Promise((resolve, reject) => {
      req.post(uc + "/api/org/v1/orgs/getUserOrgPage", param).then(resp => {
        resolve(resp.data);
      }),
        error => {
          reject(error);
        };
    });
  },
  userRolePage(param) {
    return new Promise((resolve, reject) => {
      req.post(uc + "/api/user/v1/userRoles/userRolePage", param).then(resp => {
        resolve(resp.data);
      }),
        error => {
          reject(error);
        };
    });
  },
  setMasterById(Id) {
    return new Promise((resolve, reject) => {
      req.put(uc + "/api/org/v1/orgPost/setMasterById?id=" + Id).then(resp => {
        resolve(resp.data);
      }),
        error => {
          reject(error);
        };
    });
  },
  saveUserOrgs(param) {
    return new Promise((resolve, reject) => {
      req
        .post(
          uc +
            "/api/org/v1/orgUser/addOrgUserByCode?account=" +
            param.account +
            "&orgCode=" +
            param.orgCode
        )
        .then(resp => {
          resolve(resp.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  saveUserPosts(param) {
    return new Promise((resolve, reject) => {
      req
        .post(
          uc +
            "/api/org/v1/userPost/saveUserPosts?account=" +
            param.account +
            "&postCodes=" +
            param.Code
        )
        .then(resp => {
          resolve(resp.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  delOrgUser(id) {
    return new Promise((resolve, reject) => {
      req.remove(uc + "/api/org/v1/orgUser/delOrgUser?ids=" + id).then(resp => {
        resolve(resp.data);
      }),
        error => {
          reject(error);
        };
    });
  },
  saveUserRoles(param) {
    return new Promise((resolve, reject) => {
      req
        .post(
          uc +
            "/api/role/v1/roleUser/saveUserRoles?account=" +
            param.account +
            "&codes=" +
            param.codes
        )
        .then(resp => {
          resolve(resp.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  delUserRole(param) {
    return new Promise((resolve, reject) => {
      req
        .remove(
          uc +
            "/api/role/v1/roleUser/deleteUserRole?accounts=" +
            param.account +
            "&code=" +
            param.codes
        )
        .then(resp => {
          resolve(resp.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  getUserByUserId(userId) {
    return new Promise((resolve, reject) => {
      req
        .get(uc + "/api/org/v1/orgpost/getUserByUserId?userId=" + userId)
        .then(resp => {
          resolve(resp.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  syncUserToWx(param) {
    return new Promise((resolve, reject) => {
      req
        .post(uc + "/api/user/v1/users/syncUserToWx?userId=" + param)
        .then(resp => {
          resolve(resp.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  updateUserPsw(param) {
    return new Promise((resolve, reject) => {
      req.post(uc + "/api/user/v1/user/updateUserPsw", param).then(resp => {
        resolve(resp.data);
      }),
        error => {
          reject(error);
        };
    });
  },
  // 获取所有的用户参数
  getUserParams() {
    return new Promise((resolve, reject) => {
      req.get(uc + "/api/params/v1/userParams/getUserParams").then(resp => {
        resolve(resp.data);
      }),
        error => {
          reject(error);
        };
    });
  },
  // 获取指定用户的用户参数值
  getUserParamsValue(account) {
    return new Promise((resolve, reject) => {
      req
        .get(uc + `/api/user/v1/user/getUserParams?account=${account}`)
        .then(resp => {
          resolve(resp.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  // 保存指定用户的用户参数
  saveUserParams(data, param) {
    return new Promise((resolve, reject) => {
      req
        .post(uc + "/api/user/v1/user/saveUserParams", data, param)
        .then(response => {
          resolve(response.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  getRelAuthPage(data, param) {
    return new Promise((resolve, reject) => {
      req
        .post(uc + "/api/relAuth/v1/relAuths/getRelAuthPage", data, param)
        .then(response => {
          resolve(response.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  addRelAuths(param) {
    return new Promise((resolve, reject) => {
      req
        .post(
          uc +
            "/api/relAuth/v1/relAuths/addRelAuths?code=" +
            param.code +
            "&accounts=" +
            param.accounts
        )
        .then(response => {
          resolve(response.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  getUserOrgNowNumByOrgIds(param) {
    return new Promise((resolve, reject) => {
      req
        .get(
          uc + "/api/org/v1/orgusers/getUserOrgNowNumByOrgIds?orgIds=" + param
        )
        .then(resp => {
          resolve(resp.data);
        }),
        error => {
          reject(error);
        };
    });
  },
  //添加汇报线
  addUserRel(param) {
    return new Promise((resolve, reject) => {
      req.post(uc + "/api/userRel/v1/userRel/addUserRel", param).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  //修改汇报线
  updateUserRel(param) {
    return new Promise((resolve, reject) => {
      req.post(uc + "/api/userRel/v1/userRel/updateUserRel", param).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  deleteUserRel(param) {
    return new Promise((resolve, reject) => {
      req.post(uc + "/api/userRel/v1/userRel/deleteUserRel", param).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  deleteOrg(param) {
    return new Promise((resolve, reject) => {
      req.post(uc + "/api/org/v1/org/deleteOrg", param).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  getMarketClassify(param) {
    return new Promise((resolve, reject) => {
      req.post(ucenterapi + "/internal/dict/getDictMapByConToPost", param).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  getUcDicts(param) {
    return new Promise((resolve, reject) => {
      req.post(ucenterapi + "/internal/dict/selectDictMapByCon", param).then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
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
  //获取事业部及点将类型
  getAllDjTypeOrg() {
    return new Promise((resolve, reject) => {
      req.get(portal + "/assp/flowSelect/v1/getAllDjTypeOrg").then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  },
  //获取uc事业线+事业部
  getBelongClassify() {
    return new Promise((resolve, reject) => {
      req.get(portal + "/assp/ucenterController/v1/getBelongClassify").then(
        response => {
          resolve(response.data);
        },
        error => {
          reject(error);
        }
      );
    });
  }
};
