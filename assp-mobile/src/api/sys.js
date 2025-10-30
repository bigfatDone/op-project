import utils from "@third-part/hotent-ui/src/utils.js";
import req from "@/request.js";
const portal = req.getContext().portal;

export default {
  getSysTypeByCatId(catId) {
    // return sysType.getSysTypeByCatId();
    return new Promise(resolve => {
      req
        .request({
          url: `${portal}/sys/sysType/v1/getByParentId?catId=${catId}`
        })
        .then(response => {
          resolve(utils.tile2nest(response.data));
        });
    });
  },
  getTypesByKey(typeKey) {
    return new Promise(resolve => {
      req
        .request({
          url: `${portal}/sys/sysType/v1/getTypesByKey?typeKey=${typeKey}`
        })
        .then(response => {
          resolve(utils.tile2nest(response.data));
        });
    });
  },
  getUserRelByTypeId(typeId) {
    return new Promise(resolve => {
      req
        .request({
          url: `${portal}/api/userRel/v1/userRels/getUserRelByTypeId?typeId=${typeId}`
        })
        .then(response => {
          resolve(utils.tile2nest(response.data));
        });
    });
  }
};
