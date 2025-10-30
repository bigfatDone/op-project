import req from "@/request.js";
const electronicSignature = req.getContext().infoFeedback;
export default {
  getEleTemalateList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/elecsign/template/pageFindByCriteria",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  exportInvestmentTemalatePubTemplate(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + "/elecsign/template/investment/insTemplateExport",
          params,
          "blob"
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  previewEleTemalateItem(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/elecsign/template/preview",
          params,
          "blob"
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  previewByTempBusinessKey(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/elecsign/template/previewByTempBusinessKey",
          params,
          "blob"
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getByIdEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + "/elecsign/template/getById", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  validateImportInvestmentTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/investment/elecsign/import/validate",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  publishInvestmentTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/investment/elecsign/ins/publish", params)
        .then(res => {
          resolve(res.data);
        });
    });
  },
  // 发起转让协议
  transferAgreementInitiate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/transferAgreement/initiate`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  republishEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/investment/elecsign/ins/updatePublish",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
};
