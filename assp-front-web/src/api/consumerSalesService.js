/**
 * 衣柜店面样品API
 */
import req from "@/request.js";

const consumerservice = req.getContext().consumerservice;
const ucenterapi = req.getContext().ucenterapi;
const finexchange = req.getContext().finexchange;
const bpmModel = req.getContext().bpmModel;
const collaborative = req.getContext().collaborative;
const apiageway = req.getContext().apiageway;
const xrccOppein = req.getContext().xrccOppein;

export default {
  //售服单列表
  getOrderPage(data) {
    return req.post(consumerservice + "/order/page", data);
  },
  // 售服详情
  getOrderDetails(data) {
    return req.get(
      consumerservice + "/order/" + data.id + "/detail?type=" + data.type
    );
  },
  // 导出售服列表
  excelExport(data) {
    return req.post(consumerservice + "/order/export", data, "blob");
  },
  // 关联工厂订单
  getProductionOrderPage(data) {
    return req.post(consumerservice + "/productionOrder/page", data);
  },
  // 400工单
  getWorkOrderPage(data) {
    return req.post(consumerservice + "/order/workOrder/page", data);
  },
  //获取客户工单数量
  getWorkOrderCount(data) {
    return req.get(
      consumerservice + "/order/" + data.orderId + "/workOrder/count"
    );
  },
  // 升级集团投诉
  workOrderComplaint(data) {
    return req.post(consumerservice + "/order/workOrder/complaint", data);
  },
  // 服务单回复
  orderReply(data) {
    return req.post(consumerservice + "/order/reply/", data);
  },
  // 服务单列表
  serviceOrderPage(data) {
    return req.post(consumerservice + "/serviceOrder/page", data);
  },
  // 获取处理记录
  orderProcessRecord(data) {
    let isShowAll = data.showAll ? "?showAll=1" : "";
    return req.get(
      consumerservice + "/orderProcessRecord/" + data.orderId + isShowAll
    );
  },
  // 售服单解决
  orderProcess(data) {
    return req.post(consumerservice + "/order/process/" + data.id, data.data);
  },
  // 评价查询
  getEvaluateOrder(data) {
    return req.get(
      consumerservice + "/order/evaluate/" + data.orderId + "/detail"
    );
  },
  // 内务支持
  insideUpgrade(data) {
    return req.post(consumerservice + "/order/insideUpgrade", data);
  },
  // 创建服务单
  creatOrder(data) {
    return req.post(consumerservice + "/order", data);
  },
  // 创建服务单
  updateOrder(data) {
    return req.put(consumerservice + "/order", data);
  },
  // 申请其他部门支持
  applyOtherDepartmentSupport(data) {
    return req.post(
      consumerservice + "/order/applyOtherDepartmentSupport",
      data
    );
  },
  // 升级集团通道
  upgradeChannel(data) {
    return req.post(consumerservice + "/order/upgradeChannel", data);
  },
  // 判断服务单是否可用
  available(data) {
    return req.get(
      consumerservice +
        "/serviceOrder/" +
        data.id +
        "/available?otherCategory=" +
        data.otherCategory +
        "&customerMobile=" +
        data.customerTel
    );
  },
  // 获取关联流程
  outerProcess(data) {
    return req.post(consumerservice + "/order/outerProcess/page", data);
  },
  // 判断用户是否有处理完毕权限
  hasCompleteAuthority(data) {
    return req.get(
      consumerservice + "/order/inside/hasCompleteAuthority",
      data
    );
  },
  // 判断当前用户是否回复过
  hasReply(data) {
    return req.get(
      consumerservice +
        "/order/reply/hasReply/orderId/" +
        data.orderId +
        "/userId/" +
        data.userId
    );
  },
  // 处理完毕
  complete(data) {
    return req.put(consumerservice + "/order/" + data.id + "/inside/complete");
  },
  // 完结
  completeService(data) {
    return req.post(consumerservice + "/order/completeService", data);
  },
  // 售服(商场端)是否可升级集团投诉
  hasUpgradeChannelAuthority(data) {
    return req.get(
      consumerservice + "/order/hasUpgradeGroupComplainAuthority",
      data
    );
  },
  // 服务单量统计
  statisticPage(data) {
    return req.post(consumerservice + "/order/statistic/page", data);
  },
  // 导出服务单量统计
  excelStatisticExport(data) {
    return req.post(consumerservice + "/order/statistic/export", data, "blob");
  },
  // 安装单分页查询
  installOrder(data) {
    return req.post(consumerservice + "/installOrder/page", data);
  },
  // 获取安装单附件/图片
  installOrderAttachment(data) {
    return req.get(
      consumerservice + "/installOrder/attachment/" + data.id,
      data.data
    );
  },
  // 获取安装积分
  installPoints(data) {
    return req.post(consumerservice + "/installPoints/page", data);
  },
  // 安装单评价查询
  installevaluate(data) {
    return req.get(
      consumerservice +
        "/installOrder/" +
        data.installOrderId +
        "/evaluate/detail"
    );
  },
  // 安装打卡导出
  installOrderExport(data) {
    return req.post(consumerservice + "/installOrder/export", data, "blob");
  },
  // 安装打卡明细
  installOrderStandardDetail(data) {
    return req.post(consumerservice + "/installOrderStandardDetail/page", data);
  },
  // 安装打卡明细导出
  installOrderStandardExport(data) {
    return req.post(
      consumerservice + "/installOrderStandardDetail/export",
      data,
      "blob"
    );
  },
  // 获取个人商场
  getPersonalMarkets(data) {
    return req.get(
      consumerservice + "/personalMarkets/" + data.userId,
      data.data
    );
  },
  // 维护个人商场
  saveOrUpdate(data) {
    return req.post(consumerservice + "/personalMarkets/saveOrUpdate", data);
  },
  // 安装积分导出
  installPointsExport(data) {
    return req.post(consumerservice + "/installPoints/export", data, "blob");
  },
  // 内务管理列表
  orderInsideHandleTask(data) {
    return req.post(
      consumerservice + "/order/orderInsideHandleTask/page",
      data
    );
  },
  // 删除任务
  taskDelete(data) {
    return req.post(
      consumerservice + "/order/orderInsideHandleTask/" + data.id + "/delete",
      data
    );
  },
  //更改任务执行人
  changeInsideHandler(data) {
    return req.post(
      consumerservice + "/order/orderInsideHandleTask/changeInsideHandler",
      data
    );
  },
  // 检查当前任务是否只有当前处理人
  checkIsOnlyOnehandle(data) {
    return req.get(
      consumerservice +
        "/order/orderInsideHandleTask/" +
        data.id +
        "/checkIsOnlyOnehandler",
      data.data
    );
  },
  // 暂存列表
  tempSaveRecord(data) {
    return req.get(
      consumerservice + "/installOrder/" + data.id + "/tempSaveRecord/list",
      data.data
    );
  },
  // 保修卡查询
  warrantyCardPage(data) {
    return req.post(consumerservice + "/warrantyCard/page", data);
  },
  // 保修卡导出
  warrantyCardExport(data) {
    return req.post(consumerservice + "/warrantyCard/export", data, "blob");
  },
  // 保修卡查看图片
  warrantyCardAttachment(data) {
    return req.post(consumerservice + "/attachment/list", data);
  },
  // 保修卡id激活
  warrantyCardActive(data) {
    return req.post(consumerservice + "/warrantyCard/active/" + data.id);
  },
  // 内容管理查询
  contentPage(data) {
    return req.post(consumerservice + "/content/page", data);
  },
  // 内容管理导出
  contentExport(data) {
    return req.post(consumerservice + "/content/export", data, "blob");
  },
  // 内容创建
  createContentPage(data) {
    return req.post(consumerservice + "/content/create", data);
  },
  // 内容更新
  updateContentPage(data) {
    return req.post(consumerservice + "/content/update", data);
  },
  // 内容下架
  pullContent(data) {
    return req.post(consumerservice + "/content/pull/" + data.id);
  },
  // 内容上架
  upContent(data) {
    return req.post(consumerservice + "/content/up/" + data.id);
  },
  // 删除内容
  deleteContent(data) {
    return req.post(consumerservice + "/content/delete/" + data.id);
  },
  // 创建标签栏目
  bannerCreate(data) {
    return req.post(consumerservice + "/banner/create", data);
  },
  // 获取标签栏目
  bannerList(data) {
    return req.post(consumerservice + "/banner/list", data);
  },
  // 更新标签栏目
  bannerUpdate(data) {
    return req.post(consumerservice + "/banner/update", data);
  },
  // 删除栏目
  bannerDelete(data) {
    return req.post(consumerservice + "/banner/delete/" + data.id);
  },
  // 产品品牌查询
  productBrand(data) {
    return req.post(consumerservice + "/productBrand/page", data);
  },
  // 品牌作废
  productBrandCancelled(data) {
    return req.post(consumerservice + "/productBrand/cancelled/" + data.id);
  },
  // 日志分页列表
  logPage(data) {
    return req.post(consumerservice + "/supplierInterfaceLog/page", data);
  },
  // 日志分页列表
  logExport(data) {
    return req.post(consumerservice + "/supplierInterfaceLog/export", data);
  },
  // 日志详情
  logDetail(data) {
    return req.get(
      consumerservice + "/supplierInterfaceLog/" + data.id + "/detail"
    );
  },

  // 同步接口
  againSync(data) {
    return req.post(
      consumerservice + "/supplierInterfaceLog/" + data.id + "/againSync"
    );
  },
  // 查询产品型号分页列表
  productModelPage(data) {
    return req.post(consumerservice + "/product/productModelAllPage", data);
  },
  // 查询产品型号分页列表-产品中心接口
  productModelPageByProductCenter(data) {
    return req.post(
      apiageway + "/commoditycenter/product/pageQueryProductModel",
      data
    );
  },
  // 供应商作废
  supplierCancelled(data) {
    return req.post(consumerservice + "/supplier/cancelled/" + data.id);
  },
  // 供应商分页查询接口
  supplierPage(data) {
    return req.post(consumerservice + "/supplier/page", data);
  },
  // 申请服务商售后(集团端)
  supplierUpgrade(data) {
    return req.post(consumerservice + "/order/supplierUpgrade", data);
  },
  // 申请服务商售后（商场端）
  marketsupplierUpgrade(data) {
    return req.post(consumerservice + "/order/market/supplierUpgrade", data);
  },
  // 取消服务商售后
  supplierUpgradeCancel(data) {
    return req.post(consumerservice + "/order/supplierUpgradeCancel", data);
  },
  // 新增供应商
  supplierAdd(data) {
    return req.post(consumerservice + "/supplier/add", data);
  },
  // 更新供应商
  supplierUpdate(data) {
    return req.post(consumerservice + "/supplier/update", data);
  },
  // 产品品牌创建接口
  productBrandCreate(data) {
    return req.post(consumerservice + "/productBrand/create", data);
  },
  // 产品品牌更新
  productBrandUpdate(data) {
    return req.post(consumerservice + "/productBrand/update", data);
  },
  // 业务配置列表
  supplierRegionPage(data) {
    return req.post(consumerservice + "/supplierRegion/page", data);
  },
  // 业务配置新增
  supplierRegionAdd(data) {
    return req.post(consumerservice + "/supplierRegion/add", data);
  },
  // 业务配置导出
  supplierRegionExport(data) {
    return req.post(consumerservice + "/supplierRegion/export", data, "blob");
  },
  // 供应商数据
  supplierList(data) {
    return req.post(consumerservice + "/supplier/list", data);
  },
  // 业务配置修改
  supplierRegionUpdate(data) {
    return req.post(consumerservice + "/supplierRegion/update", data);
  },
  // 获取产品类别树接口
  prodTypeTree(data) {
    return req.get(consumerservice + "/cdsf/prodTypeTreeV2", data);
  },
  // 外派服务商根据型号获取外部服务商信息
  productZnmtDetail(data) {
    return req.get(
      consumerservice + "/product/znmt/" + data.productModel + "/detail",
      data
    );
  },
  // 获取可用的供应商列表
  getUsableSupplier(data) {
    return req.get(consumerservice + "/supplier/getUsableSupplier", data);
  },
  // 获取问题类型
  getUCDictCOTreeListByRegexpLeftCode(data) {
    return req.get(
      consumerservice +
        "/mtdsbase/internal/cache/getUCDictCOTreeListByRegexpLeftCode",
      data
    );
  },
  // 安装反馈审核人查询接口
  getInstallFeedbackeList(data) {
    return req.post(consumerservice + "/installFeedback/auth/list", data);
  },
  // 删除安装反馈审核人配置
  deleteInstallFeedbackeList(data) {
    return req.post(
      consumerservice + "/installFeedback/auth/delete/" + data.id
    );
  },
  // 添加馈审核人配置
  createInstallFeedbackeList(data) {
    return req.post(consumerservice + "/installFeedback/auth/create", data);
  },
  // 导出反馈审核人
  exportInstallFeedbackeList(data) {
    return req.post(
      consumerservice + "/installFeedback/auth/export",
      data,
      "blob"
    );
  },
  // 获取K3列表
  getK3List(data) {
    return req.get(
      ucenterapi + "/internal/org/selectOrgMarketManageRightListByOrgId",
      data
    );
  },
  // 获取费用物料
  getMaterialList(data) {
    return req.post(finexchange + "/k3NormalService/k3/material/list", data);
  },
  // 选择受益/承担部门
  getAcctEnableList(data) {
    return req.post(
      finexchange + "/k3NormalService/k3/department/acctEnable/list",
      data
    );
  },
  // 安装/维修结算查询
  getBpmInfoList(data) {
    return req.post(consumerservice + "/bpmSyncRecord/page", data);
  },
  // 修改-安装/维修结算查询
  updateBpmInfo(data) {
    return req.post(consumerservice + "/bpmSyncRecord/update", data);
  },
  // 同步-安装/维修结算查询
  syncBpmInfo(data) {
    return req.post(consumerservice + "/bpmSyncRecord/sync", data);
  },
  // 安装单人工触发同步
  bpmSyncRecordTrigger(data) {
    return req.post(consumerservice + "/bpmSyncRecord/trigger", data);
  },
  // 导出-安装/维修结算查询
  exportBpmInfo(data) {
    return req.post(consumerservice + "/bpmSyncRecord/export", data, "blob");
  },
  // 安装/维修结算配置
  getBpmConfList(data) {
    return req.post(consumerservice + "/bpmBuinessConfig/page", data);
  },
  // 创建-安装/维修结算配置
  createBpmConfList(data) {
    return req.post(consumerservice + "/bpmBuinessConfig/create", data);
  },
  // 失效-安装/维修结算配置
  expireBpmConfList(data) {
    return req.post(consumerservice + "/bpmBuinessConfig/expire", data);
  },
  // 失效的数据详情-安装/维修结算配置
  getValidBpmConfDetail(data) {
    return req.get(consumerservice + "/bpmBuinessConfig/getValid", data);
  },
  // 详情-安装/维修结算配置
  getBpmConfDetail(data) {
    return req.get(consumerservice + "/bpmBuinessConfig/" + data.id + "/get");
  },
  // 外部服务商商品
  supplierServiceGoodsList(data) {
    return req.post(consumerservice + "/supplierService/goods/page", data);
  },
  // 商品同步
  syncSupplierServiceGoods(data) {
    return req.post(consumerservice + "/supplierService/goods/sync", data);
  },
  // 故障库列表
  supplierServiceFaultList(data) {
    return req.post(consumerservice + "/supplierService/fault/page", data);
    // 获取BPM配置
  },
  bpmBuinessConfigPage(data) {
    return req.post(consumerservice + "/bpmBuinessConfig/page", data);
  },
  // 获取BPM配置
  bpmBuinessConfigValid() {
    return req.get(consumerservice + "/bpmBuinessConfig/getValid");
  },
  // 外部安装管理
  serviceTicketInstallPage(data) {
    return req.post(
      consumerservice + "/serviceTicketInstall/pageFindByCriteria",
      data
    );
  },
  // 外部安装管理导出
  serviceTicketInstallExport(data) {
    return req.post(
      consumerservice + "/serviceTicketInstall/export",
      data,
      "blob"
    );
  },
  // 新增外部安装管理
  serviceTicketInstallCreate(data) {
    return req.post(consumerservice + "/serviceTicketInstall/create", data);
  },
  // 外部安装详情
  serviceTicketInstallDetail(data) {
    return req.get(consumerservice + "/serviceTicket/detail", data);
  },
  // 外部安装修改
  serviceTicketInstallModify(data) {
    return req.post(consumerservice + "/serviceTicketInstall/modify", data);
  },
  // 根据手机号跟产品型号检查单数
  toCheckRepeatNum(data) {
    return req.get(consumerservice + "/order/checkRepeatNum", data);
  },
  //改制-经销商结算配置-修改
  gaizBpmBusinessConfigModify(data) {
    return req.put(consumerservice + "/gaizBpmBusinessConfig/modify", data);
  },
  //改制-经销商结算配置-分页查询
  gaizBpmBusinessConfigGet(data) {
    return req.post(
      consumerservice + "/gaizBpmBusinessConfig/pageFindByCriteria",
      data
    );
  },
  //改制-经销商结算配置-删除
  gaizBpmBusinessConfigDelete(data) {
    return req.delete(consumerservice + "/gaizBpmBusinessConfig/delete", data);
  },
  //改制-经销商结算配置-新增
  gaizBpmBusinessConfigCreate(data) {
    return req.post(consumerservice + "/gaizBpmBusinessConfig/create", data);
  },
  //改制-经销商结算配置-详情
  gaizBpmBusinessConfigGetById(data) {
    return req.get(consumerservice + "/gaizBpmBusinessConfig/getById", data);
  },
  //改制-触发结算
  gaizApplyTriggerSettlement(data) {
    return req.post(consumerservice + "/gaizApply/triggerSettlement", data);
  },
  //改制-改制费用配置-分页查询
  gaizCostConfigGet(data) {
    return req.post(
      consumerservice + "/gaizCostConfig/pageFindByCriteria",
      data
    );
  },
  //改制-改制费用配置-新增
  gaizCostConfigAdd(data) {
    return req.post(consumerservice + "/gaizCostConfig/create", data);
  },
  //改制-改制费用配置-失效
  gaizCostConfigModify(data) {
    return req.post(consumerservice + "/gaizCostConfig/modify", data);
  },
  // 安装质量结算
  getTransferOrderPage(data) {
    return req.post(window.apiageway + "/payment/transferOrder/page", data);
  },
  exportTransferOrderPage(data) {
    return req.post(
      window.apiageway + "/payment/transferOrder/export",
      data,
      "blob"
    );
  },
  // 根据条件获取商场招商渠道列表
  getChannelList(data) {
    return req.post(ucenterapi + "/internal/org/channel/list", data);
  },
  // 根据商场+中渠道获取事业线
  getBelongMarketClassifyByMiddleChannel(data) {
    return req.get(
      consumerservice + "/org/getBelongMarketClassifyByMiddleChannel",
      data
    );
  },
  // 分页查询经销商快速回复话术表
  quickReplayPage(data) {
    return req.post(consumerservice + "/quickReplay/page", data);
  },
  // 修改经销商快速回复话术表
  quickReplayModify(data) {
    return req.post(consumerservice + "/quickReplay/modify", data);
  },
  // 服务商服务分类查询
  getServiceClass(data) {
    return req.post(collaborative + "/serviceProvider/serviceClass", data);
  },
  // 服务商服务分类查询-all
  getAllServiceClass(data) {
    return req.get(collaborative + "/serviceProvider/serviceClass/all", data);
  },
  // 价格表
  getPriceFileList(data) {
    return req.post(collaborative + "/serviceProvider/priceFileList", data);
  },
  // 协同单详情
  getCollaborativeOrderDetail(data) {
    return req.get(collaborative + "/collaborativeOrder/detailByNo", data);
  },
  // 协同单列表
  getCollaborativeOrderList(data) {
    return req.post(
      collaborative + "/collaborativeOrder/pageFindByCriteria",
      data
    );
  },
  // 服务商列表查询
  toGetServiceProviderList(data) {
    return req.post(collaborative + "/serviceProvider/list", data);
  },
  // 附件接口
  getAttachmentList(data) {
    return req.get(collaborative + "/attachment/list", data);
  },
  // 协同单列表导出
  exportByCriteria(data) {
    return req.post(
      collaborative + "/collaborativeOrder/exportByCriteria",
      data,
      "blob"
    );
  },
  // 单据同步日志
  getAcessLogList(data) {
    return req.post(collaborative + "/serviceProviderAccessLog/page", data);
  },
  // 单据同步日志-详情
  getAccessLogDetail(data) {
    return req.get(collaborative + "/serviceProviderAccessLog/" + data.id);
  },
  // 查询工单id
  getAllByWorkOrderPage(data) {
    return req.get(xrccOppein + "/xrcc/workorder/getAllByWorkOrderPage", data);
  },
  getProgress(params) {
    return new Promise((resolve, reject) => {
      req.post(apiageway + "/mtdsretail/progress/query", params).then(res => {
        if (res.status === 200) {
          resolve(res.data);
        }
      });
    });
  },
  // 添加处理记录
  createCollaborativeOrderProcessingRecord(data) {
    return req.post(
      collaborative + "/CollaborativeOrderProcessingRecord/create",
      data
    );
  },
  // 处理记录列表
  getCollaborativeOrderProcessingRecordList(data) {
    return req.post(
      collaborative + "/CollaborativeOrderProcessingRecord/pageFindByCriteria",
      data
    );
  },
  // 修改协同单产品
  batchModifyCollaborativeOrderProduct(data) {
    return req.put(
      collaborative + "/collaborativeOrderProductDetail/batch/modify",
      data
    );
  },
  // 修改协同单SN产品
  batchModifyCollaborativeOrderProductSn(data) {
    return req.post(
      collaborative + "/collaborativeOrderProductSn/batch/modify",
      data
    );
  },
  getXTOrderDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(collaborative + "/collaborativeOrder/detailByNo", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 新增售后单
  salesOrderCreate(data) {
    return req.post(window.apiageway + "/consumerservice/order", data);
  },
  // 安装单列表
  installOrderList(data) {
    return req.post(
      window.apiageway +
        "/consumerservice/serviceTicketInstall/pageFindByCriteria",
      data
    );
  },
  // 服务单号解密
  getServiceOrderPhone(data) {
    return req.get(
      window.apiageway + "/consumerservice/serviceOrder/phone",
      data
    );
  },
  //修改（协同单号+产品型号）
  modifyTwoCollaborativeOrderProduct(data) {
    return req.post(
      collaborative + "/collaborativeOrderProductDetail/modifyTwo",
      data
    );
  },
  // 催办(万和)
  urgentCollaborativeOrder(data) {
    return req.post(
      collaborative + "/collaborativeOrder/urge",
      data
    );
  },
  // 查询安装过的产品
  getInstallProductList(data) {
    return req.post(
      collaborative + "/collaborativeOrderProductDetail/listByCondition",
      data
    );
  },
  // 根据品牌和类别查询工厂订单列表
  getProductionOrderList(data) {
    return req.post(
      window.apiageway + "/consumerservice/productionOrder/listGroupByBrandAndCategory",
      data
    );
  },
  // 根据商场编码获取事业线列表
  getBelongMarketClassifyByOrgNo(data) {
    return req.post(
      window.apiageway + "/ucenterapi/internal/marketManageRightExpand/page",
      data
    );
  }
};
