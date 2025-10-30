import req from "@/request.js";

export default {
  // 登记客户管理列表
  registerCustomerList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/registerCustomer/pageFindByCriteria`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 新增登记客户管理
  registerCustomerCreate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/registerCustomer/create`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 登记客户管理详情
  registerCustomerDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/investment/registerCustomer/detail`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 删除登记客户管理
  registerCustomerDelete(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/registerCustomer/delete`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 导出登记客户管理
  exportRegisterCustomer(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/registerCustomer/export`,
          params,
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 导入登记客户管理
  importExcelRegisterCustomer(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/registerCustomer/importExcel`,
          params,
          "multipart/form-data"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 区域分配配置列表
  regionList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/region/pageFindByCriteria`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 新增区域分配配置
  regionCreate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/region/create`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 获取区域分配配置详情
  regionDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/investment/region/detail`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 删除区域分配配置
  regionDelete(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/region/delete`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 修改区域分配
  regionModify(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/region/modify`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 导出区域分配
  exportRegion(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/region/export`, params, "blob")
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 导入区域分配
  importExcelRegion(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/region/importExcel`,
          params,
          "multipart/form-data",
          {},
          true
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 覆盖导入区域分配
  overrideImportRegion(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/investment/region/overrideImport`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 意向客户管理列表
  intendedCustomerList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/potentialCustomer/pageFindByCriteria`,
          params
        )
        .then(rep => {
          resolve(rep.data);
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
  // 删除意向客户管理
  intendedCustomerDelete(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/potentialCustomer/delete`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 导入意向客户管理
  intendedCustomerImportExcel(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/potentialCustomer/importExcel`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 导出意向客户管理
  exportIntendedCustomer(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/potentialCustomer/export`,
          params,
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 操作记录查询
  operateRecordList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/operateRecord/pageFindByCriteria`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 分页查询跟进记录
  followRecordList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/followRecord/pageFindByCriteria`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 根据事业线查询招商专员
  staffListList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/region/staffList`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 分配意向客户
  staffListAssign(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/potentialCustomer/assign`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 批量分配意向客户
  staffListBatchAssign(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/potentialCustomer/batchAssign`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 导出查询跟进记录
  exportFollowRecord(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/followRecord/export`,
          params,
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 资料收集列表
  potentialCustomerDataRecord(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/investment/potentialCustomerDataRecord/pageFindByCriteria`,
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
  // 相关流程分页查询
  potentialCustomerFlowInsList(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            `/investment/potentialCustomerFlowIns/listByPotentialCustomerId`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  processInstanceStop(flowInstanceId) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/workflow/processInstance/stop/${flowInstanceId}`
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
  // 修改相关流程状态
  potentialCustomerFlowInsModify(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/potentialCustomerFlowIns/modify`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 资料收集详情
  potentialCustomerDataRecordDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway + `/investment/potentialCustomerDataRecord/detail`,
          params
        )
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
  // 获取客户管理详情
  dealerCustomerDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/investment/dealer/detail`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 意向客户-签署文件
  contractInstList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/comprehensive/investment/contract/ins/pageFindByCriteria`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 意向客户-签署文件
  contractInstListNew(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/elecsign/ins/pageFindByCriteria`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 意向客户-签署文件-撤回
  cancelContractInst(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/elecsign/ins/update`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 意向客户-签署文件-催办
  urgeContractInst(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/elecsign/instance/urge/${params.id}`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 意向客户-签署文件-签署进度
  signDetailContractInst(params) {
    return new Promise((resolve, reject) => {
      req
        .get(
          window.apiageway +
            `/elecsign/instance/signDetail`,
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
        .get(
          window.apiageway +
            `/elecsign/instance/current/signUrl`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 获取客户管理分页查询数据
  dealerPageFindByCriteria(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/dealer/pageFindByCriteria`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 导出客户管理
  exportDealer(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/dealer/export`, params, "blob")
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 获取客户管理详情数据
  getDealerMarketDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/investment/dealerMarket/detail`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 选择已经创建的商场
  dealerChooseMarket(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/dealerMarket/chooseMarket`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 流程单管理分页查询
  potentialCustomerFlowInsListAll(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            `/investment/potentialCustomerFlowIns/pageFindByCriteria`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 导出流程单管理分页
  potentialCustomerFlowInsAllExport(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/potentialCustomerFlowIns/export`,
          params,
          "blob"
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 重新分配
  reAssign(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + `/investment/registerCustomer/reAssign`, params)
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
  // 发起OA费用单据申请
  feeOrderCreate(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/feeOrder/create`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 根据条件查询OA费用单据列表
  feeOrderList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/investment/feeOrder/pageFindByCriteria`,
          params
        )
        .then(rep => {
          resolve(rep.data);
        });
    });
  },
  // 根据条件查询OA费用单据列表
  feeOrderList1(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/feeOrder/list`, params)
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
  // 表单配置的修改方法
  formConfModify(params) {
    return new Promise((resolve, reject) => {
      req
        .post(window.apiageway + `/investment/formConf/modify`, params)
        .then(rep => {
          resolve(rep.data);
        });
    });
  }
};
