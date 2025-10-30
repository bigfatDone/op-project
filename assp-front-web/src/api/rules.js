import req from "@/request.js";

export default {
  getRuleData(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/dynamicform/rule/pageFindByCriteria`, params)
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
  checkRuleLegal(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/assp-portal-eureka/assp/subsidiesFormRule/v1/checkRuleIsRequired`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  }
};
