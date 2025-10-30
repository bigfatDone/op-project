import req from "@/request.js";

const finexchange = req.getContext().finexchange;
export default {
  // k3组织列表
  orgList(data) {
    return req
      .post(finexchange + `/k3NormalService/k3/org/list`, data)
      .then(r => r.data);
  },
  // k3部门列表
  departmentList(data) {
    return req
      .post(
        finexchange + `/k3NormalService/k3/department/acctEnable/list`,
        data
      )
      .then(r => r.data);
  },
  // k3账户余额查询
  balanceQuery(data) {
    return req.post(finexchange + `/k3NormalService/k3/balance/query`, data);
  },
  // k3物料列表
  materialList(data) {
    return req
      .post(finexchange + `/k3NormalService/k3/material/list`, data)
      .then(r => r.data);
  },
  // k3物料列表
  getOrgId(data) {
    return req
      .post(finexchange + `/ucK3Relation/{classifyNo}/get`, data)
      .then(r => r.data);
  }
};
