import H5Plus from './h5plus'
import { dataURLtoFile } from '@/helper/utils'
class PlusUpload {
  constructor() {}
  /**
   * 压缩视频
   * @param {*} path
   * @returns
   */
  compressVideo(path) {
    if (!window.plus.zip.compressVideo) {
      Promise.resolve(path)
      return
    }
    let compressPath = '_doc/video-' + new Date().format('yyyyMMddhhmmss') + '-compress.mp4'
    return new Promise((resolve) => {
      window.plus.zip.compressVideo(
        {
          src: path,
          filename: compressPath,
          quality: 'medium'
        },
        function (event) {
          resolve(event)
        },
        function () {
          // window.plus.nativeUI.alert("压缩图片失败" + JSON.stringify(error));
          resolve(path)
        }
      )
    })
  }

  /**
   * 根据文件地址获取文件数据
   * @param {*} paths
   * @param {*} compress
   * @returns {Array} files,处理成功的文件列表
   */
  async handleFileByPath(paths, compress) {
    let files = []
    let _paths = paths
    for (let path of _paths) {
      // FIXME: 这里只能是视频压缩，后期需要判断文件类型
      let newPath = path
      if (compress) {
        const res = await this.compressVideo(path)
        // console.log('压缩视频', JSON.stringify(res))
        if (res && res.tempFilePath) {
          newPath = res.tempFilePath
        }
      }
      const _item = await this.getTemFile(newPath)
      if (_item.status) {
        files.push(_item.data)
      }
    }
    return files
  }

  /**
   * 唤起摄像头
   * @param {string} type
   * @param {number} maxLength
   * @param {number} duration
   * @returns files,处理成功的文件列表
   */
  async appCamera(type, maxLength, duration) {
    try {
      if (type === 'camera') {
        const path = await H5Plus.camera(true)
        return await this.handleFileByPath(path)
      } else if (type === 'video') {
        const path = await H5Plus.video(duration)
        return await this.handleFileByPath(path, true)
      } else if (type === 'pickImg') {
        const path = await H5Plus.pickImg()
        return await this.handleFileByPath(path)
      } else if (type === 'pickVideo') {
        const path = await H5Plus.pickVideo()
        return await this.handleFileByPath(path, true)
      } else {
        const path = await H5Plus.camera(true)
        return await this.handleFileByPath(path)
      }
    } catch (error) {
      // console.log(error)
      throw new Error(error)
    }
  }

  /**
   * 根据文件地址解析文件
   * @param {*} url
   * @returns
   */
  getTemFile(url) {
    return new Promise((resolve, reject) => {
      try {
        window.plus.io.resolveLocalFileSystemURL(
          url,
          (entry) => {
            entry.file((file) => {
              // console.log(`读取文件信息:${JSON.stringify(file)}`)
              let reader = new window.plus.io.FileReader()
              // const fileType = file.type.split('/')[1]
              let fileReaderTime = 0
              let fileReaderInterval = null
              let isEnterLoadEnd = false
              reader.onloadstart = async (e) => {
                // console.log('文件开始读取-onloadstart', e)
                fileReaderInterval = setInterval(() => {
                  fileReaderTime++
                  if (fileReaderTime > 15 && !isEnterLoadEnd) {
                    clearInterval(fileReaderInterval)
                    reader.abort()
                    reject({
                      status: false,
                      message: '文件太大，读取失败，请减少录像时间，重新上传录像'
                    })
                  }
                }, 1000)
              }
              reader.onload = async (e) => {
                // console.log('读取文件成功-onload', e)
              }
              reader.onloadend = async (e) => {
                // 文件读取完毕触发事件
                try {
                  // console.log('文件读取操作完成-onloadend', e)
                  isEnterLoadEnd = true
                  clearInterval(fileReaderInterval)
                  const fileInfo = dataURLtoFile(e.target.result, file.name)
                  resolve({
                    status: true,
                    message: 'success',
                    data: fileInfo
                  })
                } catch (e) {
                  reject({
                    status: false,
                    message: `onloadend失败：${JSON.stringify(e)}`
                  })
                }
              }
              reader.onprogress = async (e) => {
                // console.log('文件读取进度-onprogress', e)
              }
              reader.onabort = async (e) => {
                // console.log('取消读取文件-onabort', e)
              }
              reader.onerror = async (e) => {
                // console.log('文件读取操作失败-onerror', e)
              }
              reader.readAsDataURL(file) // 打开文件，获取文件内容
            })
          },
          (e) => {
            // 获取操作文件或目录对象失败
            reject({
              status: false,
              message: `获取操作文件或目录对象失败：${JSON.stringify(e)}`
            })
          }
        )
      } catch (e) {
        reject({
          status: false,
          message: `getTemFile-error：${JSON.stringify(e)}`
        })
      }
    })
  }
}

export default PlusUpload
