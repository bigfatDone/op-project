import req from "@/request.js";
export default {
  intendedCustomerList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/investment/potentialCustomer/pageFindByCriteria",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  // 新增意向客户管理
  intendedCustomerCreate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/potentialCustomer/create`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 修改意向客户管理
  intendedCustomerModify(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/potentialCustomer/modify`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 获取意向客户管理详情
  intendedCustomerDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/investment/potentialCustomer/detail`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 编辑资质
  updateCredential(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/potentialCustomer/updateCredential`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 获取资质详情
  credentialDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + `/investment/anonymous/credentialDetail`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 编辑加盟
  updateJoinMaterials(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/investment/potentialCustomer/updateJoinMaterials`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 获取加盟详情
  joinMaterialsDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + `/investment/anonymous/joinMaterialsDetail`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 查询当前意向客户权限
  queryPermissionStatusById(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            `/investment/potentialCustomer/queryPermissionStatusById`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 创建操作记录
  creatOperateRecord(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/operateRecord/create`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 新增跟进记录
  creatFollowRecord(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/followRecord/create`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 分享链接,返回短链接
  potentialCustomerShareLink(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/potentialCustomer/shareLink`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 查询是否有招商专员权限
  hasInvestmentSpecialist(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + `/investment/region/hasInvestmentSpecialist`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 表单配置管理列表
  pageFindByCriteria(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/formConf/pageFindByCriteria`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 意向客户-签署文件-签署链接
  signUrlContractInst(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/elecsign/instance/current/signUrl`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  }
};
