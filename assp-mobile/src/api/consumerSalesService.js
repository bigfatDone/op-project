import req from "@/request.js";

const ucenterapi = req.getContext().ucenterapi;
const collaborative = req.getContext().collaborative;


export default {
  getXTOrderDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(collaborative+ "/collaborativeOrder/detailByNo", params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  getChannelList(data) {
    return req.post(ucenterapi + "/internal/org/channel/list", data);
  },
  getServiceClass(data) {
    return req.post(collaborative + "/serviceProvider/serviceClass", data);
  },
  // 查询产品型号分页列表
  productModelPage(data) {
    return req.post(window.apiageway + "/consumerservice/product/productModelAllPage", data);
  },
  // 获取产品类别树接口
  prodTypeTree(data) {
    return req.get(window.apiageway + "/consumerservice/cdsf/prodTypeTreeV2", data);
  },
  // 根据商场+中渠道获取事业线
  getBelongMarketClassifyByMiddleChannel(data) {
    return req.get(
      window.apiageway + "/consumerservice/org/getBelongMarketClassifyByMiddleChannel",
      data
    );
  },
  // 新增外部安装管理
  serviceTicketInstallCreate(data) {
    return req.post(window.apiageway + "/consumerservice/serviceTicketInstall/create", data);
  },
  // 新增售后单
  salesOrderCreate(data) {
    return req.post(window.apiageway + "/consumerservice/order", data);
  },
  // 安装单列表
  installOrderList(data) {
    return req.post(window.apiageway + "/consumerservice/serviceTicketInstall/pageFindByCriteria", data);
  },
  // 服务单号解密
  getServiceOrderPhone(data) {
    return req.get(
      window.apiageway + "/consumerservice/serviceOrder/phone",
      data
    );
  },
  // 价格表
  getPriceFileList(data) {
    return req.post(collaborative + "/serviceProvider/priceFileList", data);
  },
  // 查询安装过的产品
  getInstallProductList(data) {
    return req.post(
      collaborative + "/collaborativeOrderProductDetail/listByCondition",
      data
    );
  }
}