import { AuthParams } from "@/helper/constant";
const html5Plus = {
  // 使用每个方法之前先调用该方法  用法参考HeaderBar.vue
  onPlusReady: (callback, context = this) => {
    if (window.plus) {
      callback.call(context);
    } else {
      document.addEventListener("plusready", callback.bind(context));
    }
  },
  // 关闭Webview窗口
  closeWebview: () => {
    var ws = window.plus.webview.currentWebview();
    ws.parent().close();
  },
  backWebView: () => {
    window.plus.webview.currentWebview().back();
  },
  // 拍照
  camera: (func, type) => {
    const cmr = window.plus.camera.getCamera();
    const res = cmr.supportedImageResolutions[0];
    const fmt = cmr.supportedImageFormats[0];
    const df = { resolution: res, format: fmt };
    if (type === 1) {
      delete df.format;
    }
    cmr.captureImage(
      path => {
        func(1, path);
      },
      error => {
        func(0, error.message);
      },
      df
    );
  },
  // 从相册中选取一张图片
  pick: func => {
    window.plus.gallery.pick(
      path => {
        func(1, path);
      },
      e => {
        func(0, e.message);
      },
      { filter: "none" }
    );
  },
  createUpload(path, isCompress, uploadType, func) {
    function upload(path) {
      let AccessToken = sessionStorage.getItem("Oauth2-AccessToken");
      var task = plus.uploader.createUpload(
        window.context.portal +
          "/system/file/v1/upload?uploadType=" +
          uploadType +
          "&" +
          AuthParams,
        { method: "POST", blocksize: 204800, priority: 100 },
        function(t, status) {
          // 上传完成
          if (status == 200) {
            func(true, t.responseText);
          } else {
            func(false, t.responseText);
          }
        }
      );
      task.addFile(path, { key: path });
      task.addData("string_key", "string_value");
      task.setRequestHeader("Oauth2-AccessToken", AccessToken);
      task.start();
    }

    if (isCompress) {
      html5Plus.compressImage(path).then(fileDir => {
        upload(fileDir);
      });
    } else {
      upload(path);
    }
  },
  compressImage(path) {
    let compressPath =
      "_doc/asspimage-" + new Date().format("yyyyMMddhhmmss") + ".compress.png";
    return new Promise((resolve, reject) => {
      window.plus.zip.compressImage(
        {
          src: path,
          dst: compressPath,
          format: "png",
          width: "200px",
          quality: 100
        },
        function(event) {
          //  plus.nativeUI.alert("图片信息"+JSON.stringify(event));
          resolve(event.target);
        },
        function(error) {
          plus.nativeUI.alert("压缩图片失败" + JSON.stringify(error));
          resolve(path);
        }
      );
    });
  },
  /**
   * @description 压缩视频
   * @date 2021-04-26
   * @param {*} path
   */
  compressVideo(path) {
    if (!window.plus.zip.compressVideo) {
      Promise.resolve(path);
      return;
    }
    let compressPath =
      "_doc/asspimage-" + new Date().format("yyyyMMddhhmmss") + "-compress.mp4";
    return new Promise(resolve => {
      window.plus.zip.compressVideo(
        {
          src: path,
          filename: compressPath,
          quality: "medium"
        },
        function(event) {
          resolve(event);
        },
        function() {
          // window.plus.nativeUI.alert("压缩图片失败" + JSON.stringify(error));
          resolve(path);
        }
      );
    });
  },
  /**
   * 获取定位信息
   */
  getCurrentPosition() {
    return new Promise((resolve, reject) => {
      plus.geolocation.getCurrentPosition(
        function(p) {
          let detailAddresses = p.addresses;
          if (p.address && p.address.streetNum) {
            detailAddresses += p.address.streetNum;
          }
          resolve(detailAddresses);
          // plus.nativeUI.alert(JSON.stringify(p));
        },
        function(e) {
          reject("");
          plus.nativeUI.alert(
            '无法获取您的位置信息,请到手机系统设置中打开定位服务才能填报，并允许"我的欧派"使用定位服务'
          );
        },
        { enableHighAccuracy: true }
      );
    });
  }
};

html5Plus.install = Vue => {
  Vue.prototype.$html5Plus = html5Plus;
};

export default html5Plus;
