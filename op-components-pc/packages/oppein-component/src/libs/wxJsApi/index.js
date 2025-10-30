// TODO: 单独分离出wxjssdk
import { JsApiSignature } from '~pkg/request-server/api/public'
import { dataURLtoFile } from '@/helper/utils'
import { dataFilter } from '@/filters/date'

const JS_API_LIST = ['checkJsApi', 'chooseImage', 'getLocalImgData']

const getLocalImgData = (localId, index, fileName) => {
  return new Promise((resolve, reject) => {
    wx.getLocalImgData({
      localId: localId,
      success: (res) => {
        const localData = res.localData
        const _fileName = fileName || `${dataFilter(new Date().getTime(), 'YYYY-MM-DD-HH-mm-ss')}_${index}.jpg`
        const _file = dataURLtoFile(localData, _fileName)
        resolve(_file)
      },
      fail: (error) => {
        console.log('getLocalImageData', error)
        reject(error)
      }
    })
  })
}

/**
 * @param {*} count  最多可以选择的文件个数
 * @param {*} options sourceType: ['album', 'camera'], mediaType: ['image', 'video', 'mix'], maxDuration
 * @param {options} sourceType 图片和视频选择的来源，album：从相册选择，camera：使用相机拍摄
 * @returns
 */
export function wxChooseImage(count, options = {}) {
  const { sourceType, sizeType } = options
  return new Promise((resolve, reject) => {
    wx.ready(() => {
      wx.chooseImage({
        count: count || 9, // 默认9
        sizeType: sizeType || ['original', 'compressed'], // 可以指定是原图还是压缩图，默认二者都有
        sourceType: sourceType || ['album', 'camera'], // 可以指定来源是相册还是相机，默认二者都有
        success: async (res) => {
          const localIds = res.localIds
          const fileList = []
          for (let index in localIds) {
            if (localIds[index] && typeof localIds[index] === 'string') {
              const _file = await getLocalImgData(localIds[index], index)
              fileList.push(_file)
            }
          }
          resolve(fileList)
        },
        fail: (error) => {
          console.log('chooseImage', error)
          reject(error)
        }
      })
    })
  })
}

export function wxCheckJsApi(jsApiList) {
  return new Promise((resolve) => {
    wx.checkJsApi({
      jsApiList: jsApiList, // 需要检测的JS接口列表，所有JS接口列表见附录2,
      success: function (res) {
        // 以键值对的形式返回，可用的api值true，不可用为false
        // 如：{"checkResult":{"chooseImage":true},"errMsg":"checkJsApi:ok"}
        const { checkResult } = res
        resolve(checkResult)
      }
    })
  })
}
