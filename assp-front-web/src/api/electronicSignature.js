import req from "@/request.js";
const ucenterapi = req.getContext().ucenterapi;
const electronicSignature = req.getContext().infoFeedback;
export default {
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
  getInfoTemalateLibList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/info/template/lib/pageFindByCriteria",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  createInfoTemalateLibList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/info/template/lib/create", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getByIdInfoTemalateLibList(params) {
    return new Promise((resolve, reject) => {
      req
        .get(electronicSignature + "/info/template/lib/getById", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getByTypeInfoTemalateLibList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/info/template/params/listByType", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  modifyInfoTemalateLibList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/info/template/lib/modify", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getEleTemalateList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/template/pageFindByCriteria",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getGroupEleTemalateList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/group/template/pageFindByCriteria",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  deleteEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/template/delete?id=" + params.id
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  deleteGroupEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/group/template/delete?id=" + params.id
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  createEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/template/create", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  createGroupEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/group/template/create", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  modifyEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/template/modify", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  modifyGroupEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/group/template/modify", params)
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
        .get(electronicSignature + "/elec/contract/template/getById", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getByIdGroupEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .get(electronicSignature + "/elec/contract/group/template/getById", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  publishEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/template/publish", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  publishGroupEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/group/template/publish", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getSealsList(params) {
    return new Promise((resolve, reject) => {
      req.post(electronicSignature + "/common/seal/list", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  getEleTemalateHisList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/template/pageHisFindByCriteria",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getGroupEleTemalateHisList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/group/template/pageHisFindByCriteria",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  changeStatusEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/template/changeStatus",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  changeStatusGroupEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/group/template/changeStatus",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getEleTemalatePubList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/pageFindByCriteria",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  deleteEleTemalatePub(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/pub/delete?id=" + params.id)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  reportEleTemalatePub(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/pub/report", params, "blob")
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  exportEleTemalatePubTemplate(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          electronicSignature + "/elec/contract/pub/insTemplateExport",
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
  republishEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/republish",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  createEleTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/pub/create", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  modifyEleTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/pub/modify", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getEleTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .get(electronicSignature + "/elec/contract/pub/getById", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  validateImportEleTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/validateImport",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  validateImportInvestmentEleTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature +
            "/elec/contract/pub/instance/investment/validateImport",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  importEleTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/import",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getEleTemalatePubImportList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature +
            "/elec/contract/pub/instance/pageFindByCriteria",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  exportInsDataEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/exportInsData",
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
  previewEleInstanceTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          electronicSignature +
            "/elec/contract/pub/instance/signDoc/preview/" +
            params.id,
          null,
          "blob"
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  publishEleTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/pub/publish", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  flowPublishEleTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/pub/commit", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  dealerFlowPublishEleTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + "/investment/dealer/contract/commit", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  flowUpdateEleTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/relaunch/update",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getEleTemalateSignList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature +
            "/elec/contract/pub/instance/pageFindByCriteria",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getEleTemalateSignListByAuth(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/pageByAuth",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  countEleTemalateSignList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/elec/contract/pub/instance/count", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  countEleTemalateMySignList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/countByAuth",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getEleTemalatePubExport(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/exportByAuth",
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
  deleteEleTemalatePubItem(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature +
            "/elec/contract/pub/instance/delete?id=" +
            params.id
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
          electronicSignature + "/elec/contract/template/preview",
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
  previewEleTemalatePubItem(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/preview",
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
  cancelEleTemalateSign(params) {
    return new Promise((resolve, reject) => {
      req
        .put(electronicSignature + "/elec/contract/pub/instance/cancel", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  eleTemalateSignProcess(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          electronicSignature +
            "/elec/contract/pub/instance/signDetail/" +
            params.id
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  exportEleTemalateSignList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/export",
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
  exportEleTemalateCancelSignList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/cancel/export",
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
  exportEleTemalateMySignList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/exportByAuth",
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
  getEleSignUrl(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          electronicSignature + "/elec/contract/pub/instance/current/signUrl",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getMarketEleSignUrl(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          electronicSignature + "/elec/contract/pub/instance/org/preAndDown",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  urgeEleSign(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/urge/" + params.id
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  eleSignAddFile(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature +
            "/elec/contract/pub/instance/supplementAttachment/upload",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getEleSignFileList(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          electronicSignature +
            "/elec/contract/pub/instance/supplementAttachment/list?id=" +
            params.id
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  batchUrgeEleSign(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/elec/contract/pub/instance/urge/batch",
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
          electronicSignature + "/investment/contract/ins/insTemplateExport",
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
  validateImportInvestmentTemalatePubContract(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/investment/contract/ins/validateAndImport",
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
        .post(window.apiageway + "/investment/promise/publish", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  dataReleaseList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/common/dataRelease/page", params)
        .then(res => {
          resolve(res.data);
        });
    });
  },
  createDataRelease(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/common/dataRelease/create", params)
        .then(res => {
          resolve(res.data);
        });
    });
  },
  updateDataRelease(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/common/dataRelease/update", params)
        .then(res => {
          resolve(res.data);
        });
    });
  },
  switchStatus(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/common/dataRelease/status/switch", params)
        .then(res => {
          resolve(res.data);
        });
    });
  },
  deleteDataRelease(params) {
    return new Promise((resolve, reject) => {
      req
        .get(electronicSignature + "/common/dataRelease/delete", params)
        .then(res => {
          resolve(res.data);
        });
    });
  },
  dataReleasePageByAuthList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(electronicSignature + "/common/dataRelease/pageByAuth", params)
        .then(res => {
          resolve(res.data);
        });
    });
  },
  getApplicationList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          electronicSignature + "/common/dataRelease/application/page",
          params
        )
        .then(res => {
          resolve(res.data);
        });
    });
  }
};
