import req from "@/request.js";
import OSS from "ali-oss";
export default {
  // 管理端-分页查询活动列表
  getActivityPage(params, url) {
    return new Promise((resolve, reject) => {
      req.post(window.apiageway + url, params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  // 创建活动
  createActivity(params, url) {
    return new Promise((resolve, reject) => {
      req.post(window.apiageway + url, params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  // 编辑活动
  editActivity(params, url) {
    return new Promise((resolve, reject) => {
      req.post(window.apiageway + url, params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  // 上线、下线状态
  upOrDownActivity(params, url) {
    return new Promise((resolve, reject) => {
      req.post(window.apiageway + url, params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  // 删除活动
  deleteActivity(params, url) {
    return new Promise((resolve, reject) => {
      req.post(window.apiageway + url, params).then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  // 添加一个异步下载任务
  addAttachmentDownload(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway + "/attachment/attachment/addAttachmentDownload",
          params
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 导出某个活动的下载记录
  downloadDetail(params, url) {
    return new Promise((resolve, reject) => {
      req.get(window.apiageway + url, params, "blob").then(res => {
        if (res.status) {
          resolve(res.data);
        }
      });
    });
  },
  getOssToken(data) {
    return new Promise((resolve, reject) => {
      req
        .get(window.apiageway + "/attachment/attachment/ossToken", data)
        .then(res => {
          if (res.status) {
            resolve(res);
          } else {
            reject(res);
          }
        })
        .finally(() => {});
    });
  },

  // 获取oss临时令牌
  getOssUploadToken() {
    return new Promise((resolve, reject) => {
      var ossToken = localStorage.getItem("ossToken")
        ? JSON.parse(localStorage.getItem("ossToken"))
        : "";
      if (ossToken) {
        // 后端超时时间一小时 前端设置超时前10分钟有效
        if (ossToken.expiration - new Date().getTime() >= 36000) {
          resolve(ossToken);
          return false;
        }
      }
      this.getOssToken({})
        .then(res => {
          if (res.data.status && res.data.data.securityToken) {
            // 设置超时时间reject
            localStorage.setItem("ossToken", JSON.stringify(res.data.data));
            resolve(res.data.data);
          } else {
            reject(res.data.data);
          }
        })
        .catch(error => {
          reject(error);
        });
    });
  },
  // 释放附件下载引用
  releaseDownload(id) {
    return new Promise((resolve, reject) => {
      req
        .remove(
          window.apiageway + "/attachment/attachment/download/release/" + id,
          {}
        )
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 新增附件下载次数
  addAttachmentDownloadCount(params) {
    return new Promise((resolve, reject) => {
      req
        .post(
          window.apiageway +
            "/attachment/attachment/download/addAttachmentDownloadCount?relaDownloadId=" +
            params.relaDownloadId,
          {}
        )
        .then(res => {
          if (res.status) {
            resolve(res.status);
          }
        });
    });
  },
  // 获取电子书详情接口
  getEbookDetail(params) {
    return new Promise((resolve, reject) => {
      req
        .get(`${window.apiageway}/apply/ebook/${params.eBookId}/get`, {
          taskNoticeId: params.taskNoticeId
        })
        .then(res => {
          if (res.status) {
            resolve(res.data);
          } else {
            resolve({ status: false });
          }
        });
    });
  },
  // 查询分类列表
  getCategoryList(params) {
    return new Promise((resolve, reject) => {
      req
        .post(`${window.apiageway}/apply/category/listFindByCriteria`, params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 创建分类
  createCategory(params) {
    return new Promise((resolve, reject) => {
      req
        .post(`${window.apiageway}/apply/category/create`, params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 批量修改分类属性
  updateCategory(params) {
    return new Promise((resolve, reject) => {
      req
        .post(`${window.apiageway}/apply/category/batchUpdate`, params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  },
  // 批量删除分类
  deleteCategory(params) {
    return new Promise((resolve, reject) => {
      req
        .post(`${window.apiageway}/apply/category/delete`, params)
        .then(res => {
          if (res.status) {
            resolve(res.data);
          }
        });
    });
  }
};
