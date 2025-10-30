import OSS from "ali-oss";
export default {
  name: "downloadAliyunFilesMixins",
  methods: {
    getOssToken(data) {
      return new Promise((resolve, reject) => {
        this.$http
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
    downLoadItem(item) {
      this.getOssUploadToken().then(result => {
        let secure = false;
        if (
          process.env.NODE_ENV === "production" ||
          process.env.NODE_ENV === "ver"
        ) {
          secure = true;
        }
        let client = new OSS({
          accessKeyId: result.appKey,
          accessKeySecret: result.appSecret,
          stsToken: result.securityToken,
          bucket: result.bucket,
          secure: secure,
          endpoint: secure
            ? result.endpoint.replace(/^http:/, "https:")
            : result.endpoint
        });

        let fileName = item.name || item.ossKey;
        let downResult = client.signatureUrl(
          decodeURIComponent(item.path) || item.ossKey,
          {
            expires: 3600,
            response: {
              "content-disposition": 'attachment; filename="' + fileName + '"'
            }
          }
        );
        window.location.href = downResult;
      });
      // window.open(this.handlePath(item))
    }
  }
};
// export default downloadAliyunFilesMixins;
