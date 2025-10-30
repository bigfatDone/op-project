import req from "@/request.js";
const ucenterapi = req.getContext().ucenterapi;
const infoFeedback = req.getContext().infoFeedback;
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
  getInfoTemalateConfigList(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/info/template/page", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  deleteInfoTemalateConfig(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/info/template/delete", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  createInfoTemplate(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/info/template/create", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  getInfoTemplate(params) {
    return new Promise((resolve, reject) => {
      req
        .get(infoFeedback + "/info/template/getById?id=" + params.id)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  modifyInfoTemplate(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/info/template/modify", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  previewInfoTemplate(params) {
    return new Promise((resolve, reject) => {
      req
        .get(infoFeedback + "/info/template/preview", params, "blob")
        .then(res => {
          if (res.status) {
            resolve(res);
          }
        });
    });
  },
  previewInfoTemplateNow(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/template/previewNow", params, "blob")
        .then(res => {
          if (res.status) {
            resolve(res);
          }
        });
    });
  },
  activeInfoTemplate(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/info/template/active", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  deprecatedInfoTemplate(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/info/template/deprecated", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  getInfoTemplateParamsList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/template/params/page", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getClassifyInfoTypeList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/rela/pageFindByCriteria", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getInfoDeliveryList(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/info/management/page", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  exportInfoDeliveryList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/management/export", params, "blob")
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  exportInfoDeliveryTemplate(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          infoFeedback + "/info/management/insTemplateExport",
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
  importInfoTemalatePubInstance(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/instance/importInfoInstance", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  validateImportInfoTemalatePubInstance(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          infoFeedback + "/info/instance/importInfoInstance/validate",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getEleInfoTemalatePubInstanceList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/instance/page/notify", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  countInfoSignList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/instance/page/notify/count", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  exportNotifyInsData(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          infoFeedback + "/info/instance/notify/exportInsData",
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
  previewInfoTemalatePubItem(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/instance/preview", params, "blob")
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  deleteInfoInstancePubItem(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/instance/delete?id=" + params.id)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getExportInfoTemplate(params) {
    return new Promise((resolve, reject) => {
      req
        .get(infoFeedback + "/info/management/infoTemplate", params, "blob")
        .then(res => {
          if (res.status) {
            resolve(res);
          }
        });
    });
  },
  deleteInfoDelivery(params) {
    return new Promise((resolve, reject) => {
      req
        .remove(infoFeedback + "/info/management/delete/" + params.infoId)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  validInfoDeliveryExportFile(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/info/management/valid", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  getDictMapByCon(params) {
    return new Promise((resolve, reject) => {
      req
        .post(ucenterapi + "/internal/dict/selectDictMapByCon", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  createInfoDelivery(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/info/management/create", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  updateInfoDelivery(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/info/management/update", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  createPublishInfoDelivery(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/management/publishOnCreate", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  editPublishInfoDelivery(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/management/publishOnEdit", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  commitInfoDelivery(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/info/management/commit", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  updateCommitInfoDelivery(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/management/relaunch/update", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getInfoDeliveryDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(infoFeedback + "/info/management/detail/" + params.infoId)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getInfoDetailsList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/instance/page/manage", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getMarketInfoDetailsList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/instance/page/business", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  discardInfoDetails(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/instance/discard/" + params.id)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  batchDiscardInfoDetails(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/instance/batch/discard", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  infoDetailsSignProcess(params) {
    return new Promise((resolve, reject) => {
      req
        .get(infoFeedback + "/info/instance/signDetail/" + params.id)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  exportInfoDetailsList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/instance/export", params, "blob")
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getInfoDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(infoFeedback + "/info/instance/detail/" + params.instanceId)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  confirmInfoDetail(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/info/instance/feedback", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  readInfoDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/info/instance/read/" + params.instanceId)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getInfoSignUrl(params) {
    return new Promise((resolve, reject) => {
      req.get(infoFeedback + "/info/instance/signUrl", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  // 报表二期
  infoReportList(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/report/page/info", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  infoReportDetail(params) {
    return new Promise((resolve, reject) => {
      req.get(infoFeedback + "/report/info/detail/" + params.id).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  activityReportList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/report/activityInstance/page", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  exportActivityReportList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/report/activityInstance/export", params, "blob")
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getDataReportTemplate(params) {
    return new Promise((resolve, reject) => {
      req
        .get(infoFeedback + "/report/dataReport/template", {}, "blob")
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  importDateReport(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/report/importData", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  dataReportList(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/report/page/dataReport", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  deleteDataReport(params) {
    return new Promise((resolve, reject) => {
      req.post(infoFeedback + "/report/dataReport/delete", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  exportDateReport(params) {
    return new Promise((resolve, reject) => {
      req
        .post(infoFeedback + "/report/dataReport/export", params, "blob")
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getInfoUrl(params) {
    return new Promise((resolve, reject) => {
      req.get(infoFeedback + "/info/instance/signUrl", params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  }
};
