import req from "@/request.js";
export default {
  getPartDataByCode(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/consumerservice/installFeedback/partScan/getData",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  getProductionOrder(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/productionOrder/search",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  dictionarySearch(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/mtdsretail/dictionary/search", params)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  getDraftPageFindByCriteria(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/consumerservice/installFeedback/draft/pageFindByCriteria",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data.data);
          }
        });
    });
  },
  specialApplyDraftSubmit(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/specialApplyDraft/submit",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  specialApplyDraftCreate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/specialApplyDraft/create",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  specialApplyDraftModify(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/specialApplyDraft/modify",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  pageFindByDraftCriteria(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/consumerservice/specialApplyDraft/pageFindByCriteria",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data.data);
          }
        });
    });
  },
  getDraftDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + "/consumerservice/specialApplyDraft/getById",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  deleteDraft(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + "/consumerservice/specialApplyDraft/delete",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  getProductOrder(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/mtdsretailouter/productionOrderQuery/selectProductionOrderFromEsByContractNo",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  getUpiAutomatedCheck(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            "/consumerservice/installFeedback/getUpiAutomatedCheck",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  modifyForm(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/defaultFormHandler/modify",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  getPhysicalShopChannelByFictitiousShopId(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            "/ucenterapi/internal/business/getPhysicalShopChannelByFictitiousShopId",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  addIdentityUserList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/consumerservice/identityUser/create", params)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  getIdentityUserList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/identityUser/pageFindByCriteria",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  selectAccountListByIdList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/ucenterapi/internal/account/selectAccountListByIdList",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  getClassifyLeave(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            "/consumerservice/specialApply/api/sys/tree/classify/leave/list",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  getApproveUser(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/installFeedback/auth/list",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  gaizAddrConf(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/gaizAddrConf/pageFindByCriteria",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  getQuickRepairPoint(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            "/consumerservice/gaizAddrConf/MTDS/GetQuickRepairPointByRegion",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  validAndModify(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/consumerservice/identityUser/validAndModify",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  getProgress(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/mtdsretail/progress/query", params)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  checkOrderInitiateCondition(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/consumerservice/gaizApply/checkOrderInitiateCondition",
          params
        )
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  }
};
