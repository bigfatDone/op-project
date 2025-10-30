import req from "@/request.js";

export default {
  getByIdEleTemalate(params) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + "/elecsign/template/getById", params)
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
          window.apiageway + "/elecsign/template/preview",
          params,
          "blob"
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  }
}