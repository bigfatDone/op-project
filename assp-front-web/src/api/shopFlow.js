/**
 * 店面流程API
 */
import req from "@/request.js";

const shopFlow = req.getContext().shopFlow;
export default {
  getAllDmzgRecord(data) {
    return req.post(shopFlow + "/runtime/instance/v1/getAllDmzgRecord", data); //店面整改流程列表
  },
  getJson(data) {
    return req.get(shopFlow + "/assp/shopChange/v1/getJson", data); //店面流程详情
  },
  getShopCheckRecord(data) {
    return req.post(shopFlow + "/runtime/instance/v1/getShopCheckRecord", data); //店面验收流程列表
  },
  downListJson(data) {
    return req.post(shopFlow + "/assp/shopSampleCommon/v1/listJson", data); //下架样品列表
  },
  upListJson(data) {
    return req.post(
      shopFlow + "/assp/shopChange/v1/getShopSamplePageByCon",
      data
    ); //上架样品列表
  }
};
