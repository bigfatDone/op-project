/**
 * 集团制度API
 */
import req from "@/request.js";

export default {
  getClassifyAuth(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + `/apply/promoMaterialsFill/getClassifyAuth`,
          params
        )
        .then(rep => {
          const { data, status } = rep.data || {};
          if (status) {
            resolve(data);
          } else {
            reject(data);
          }
        });
    });
  }
};
