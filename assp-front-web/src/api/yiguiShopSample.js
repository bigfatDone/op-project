/**
 * 衣柜店面样品API
 */
import req from "@/request.js";

const bpmRunTime = req.getContext().bpmRunTime;

export default {
  //店面信息列表
  shopInfoList(data) {
    return req.post(bpmRunTime + "/assp/shopInfo/v1/list", data);
  },
  //整改记录
  listByCon(data) {
    return req.post(bpmRunTime + "/assp/shopChangeWardrobe/v1/listByCon", data);
  },
  // 样品信息列表
  viewSample(data) {
    return req.post(bpmRunTime + "/assp/shopSampleWardrobe/v1/listJson", data);
  },
  // 查询店面信息
  shopInfoDetail(data) {
    return req.post(bpmRunTime + "/assp/shopInfo/v1/getDetail", data);
  },
  // 保存店面信息
  shopInfoSave(data) {
    return req.post(bpmRunTime + "/assp/shopInfo/v1/save", data);
  },
  // 导出店面信息
  excelExport(data) {
    return req.post(bpmRunTime + "/assp/shopInfo/v1/export", data, "blob");
  },
  // 导出整改记录
  changeExcelExport(data) {
    return req.post(
      bpmRunTime + "/assp/shopChangeWardrobe/v1/export",
      data,
      "blob"
    );
  },
  // 获取店面类型
  getShopType(data) {
    return req.get(bpmRunTime + "/assp/shopCheck/v1/getShopType", data);
  },
  // 保存整改记录
  shopChangSave(data) {
    return req.post(bpmRunTime + "/assp/shopChangeWardrobe/v1/save", data);
  },
  // 删除整改记录
  changeRemove(ids) {
    return req.remove(
      `${bpmRunTime}/assp/shopChangeWardrobe/v1/remove?ids=${ids}`
    );
  },
  // 导出MTDS店面信息
  mtdsExport(data) {
    return req.post(bpmRunTime + "/assp/shopInfo/v1/mtds/export", data, "blob");
  },
  // 批量上/下架样品
  sampleUpdate(data) {
    return req.post(bpmRunTime + "/assp/shopSampleWardrobe/v1/update", data);
  },
  // 导出样品信息
  sampleExport(data) {
    return req.post(
      bpmRunTime + "/assp/shopSampleWardrobe/v1/export",
      data,
      "blob"
    );
  },
  // 获取是否能新建整改
  isCreatChange(data) {
    return req.get(bpmRunTime + "/assp/shopInfo/v1/check", data);
  },

  // 商场管理列表
  getMarketManageRightList(data) {
    return req.post(bpmRunTime + "/assp/opMarketManageRight/page", data);
  },

  // 商场详情
  getMarketManageRightDetail(data) {
    return req.get(bpmRunTime + "/assp/opMarketManageRight/detail", data);
  },

  // 更新商场信息
  updateMarketManageRightDetail(data) {
    return req.post(bpmRunTime + "/assp/opMarketManageRight/update", data);
  }
};
