class H5Plus {
  constructor() {}

  /**
   * 摄像头拍照
   * @param {*} noFormat 是否格式化
   * @returns
   */
  camera(noFormat) {
    return new Promise((resolve, reject) => {
      const cmr = window.plus.camera.getCamera()
      const res = cmr.supportedImageResolutions[0]
      const fmt = cmr.supportedImageFormats[0]
      const df = { resolution: res, format: fmt }
      if (noFormat) {
        delete df.format
      }
      cmr.captureImage(
        (path) => {
          resolve([path])
        },
        (error) => {
          reject({
            status: false,
            message: `captureImage：${JSON.stringify(error)}`
          })
          if (error && error.code == 11 && error.message && error.message.toLocaleLowerCase().indexOf('permission') > -1) {
            alert('当前应用无法访问相机，请在手机设置中打开此应用的相机使用权限！')
          }
        },
        df
      )
    })
  }
  /**
   * 摄像
   * @param {*} duration 持续时间
   * @returns
   */
  video(duration) {
    return new Promise((resolve, reject) => {
      const cmr = window.plus.camera.getCamera()
      const res = cmr.supportedImageResolutions[0]
      const fmt = cmr.supportedImageFormats[0]
      cmr.startVideoCapture(
        (path) => {
          resolve([path])
        },
        (error) => {
          reject({
            status: false,
            message: `startVideoCapture ${JSON.stringify(error)}`
          })
          if (error && error.code == 11) {
            alert('当前应用无法访问相机，请在手机设置中打开此应用的相机使用权限！')
          }
        },
        { resolution: res, format: fmt, videoMaximumDuration: duration || 15 }
      )
    })
  }
  /**
   * 从相册中选取多张图片
   * @returns
   */
  pickImg() {
    return new Promise((resolve, reject) => {
      window.plus.gallery.pick(
        (e) => {
          resolve(e.files)
        },
        (e) => {
          reject({
            status: false,
            message: `pickImg：${JSON.stringify(e)}`
          })
        },
        {
          filter: 'image',
          multiple: true
        }
      )
    })
  }
  /**
   * 从相册中选取多个视频
   * @returns
   */
  pickVideo() {
    return new Promise((resolve, reject) => {
      window.plus.gallery.pick(
        (e) => {
          resolve(e.files)
        },
        (e) => {
          reject({
            status: false,
            message: `pickVideo：${JSON.stringify(e)}`
          })
        },
        {
          filter: 'video',
          multiple: true
        }
      )
    })
  }
}

export default new H5Plus()
