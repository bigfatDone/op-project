import req from "@/request.js";

const portal = req.getContext().portal;
export default {
  // 衣柜店面信息查询
  getShopInfoList(queryFilter) {
    return new Promise(resolve => {
      req.post(portal + "/assp/shopInfo/v1/list", queryFilter).then(res => {
        if (res.status === 200) {
          resolve(res.data);
        }
      });
    });
  },
  // 衣柜店面信息详情查询
  ShopInfoDetail(queryFilter) {
    return new Promise(resolve => {
      req
        .post(portal + "/assp/shopInfo/v1/getDetail", queryFilter)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  },
  // 整改记录
  listByCon(queryFilter) {
    return new Promise(resolve => {
      req
        .post(portal + "/assp/shopChangeWardrobe/v1/listByCon", queryFilter)
        .then(res => {
          if (res.status === 200) {
            resolve(res.data);
          }
        });
    });
  }
};
