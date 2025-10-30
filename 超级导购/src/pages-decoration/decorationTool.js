/*
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-01-20 09:26:10
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-10-12 14:50:44
 * @FilePath: \sale-tool-frontend\src\pages-decoration\decorationTool.js
 */
import { deepClone, getFileSuffix } from '@/utils/tools'
import { uploadMultipleImage as uploadFileSpecial } from '@/libs/alioss/uploadFileSpecial'
import { Toast } from '@/utils/dialog'

export const handleFile = (fileList) => {
  if (!fileList) {
    return fileList
  }
  fileList.forEach((file) => {
    file.path = file.ossKey
    file.ossKey = file.url
  })
  return fileList
}

export const handleOssKey = (data) => {
  const list = data.map((file) => {
    file = deepClone(file)
    file.filename = file.fileName || file.name
    file.ossKey = file.path
    return file
  })
  return list
}

const downloadFile = (list) => {
  return new Promise((resolve) => {
    const results = []
    list.forEach((item) => {
      // 根据文件后缀设置 Accept 头
      const suffix = getFileSuffix(item.url)
      let acceptHeader = '*/*' // 默认接受所有类型
      if (suffix === 'xls' || suffix === 'xlsx') {
        acceptHeader = 'application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      } else if (suffix === 'doc' || suffix === 'docx') {
        acceptHeader = 'application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      }
      uni.downloadFile({
        url: item.url,
        header: {
          Accept: acceptHeader
        },
        success: (res) => {
          if (res.statusCode === 200) {
            results.push({
              tempFilePath: res.tempFilePath,
              originalSuffix: suffix,
              originalUrl: item.url
            })
            if (results.length === list.length) {
              resolve(results)
            }
          }
        }
      })
    })
  })
}

export const copyFileList = async (attachmentsList) => {
  if (!attachmentsList || attachmentsList.length === 0) {
    return []
  }
  const downloadResults = await downloadFile(attachmentsList)

  // 处理文件路径，修正文件扩展名
  const processedFiles = downloadResults.map((item) => {
    const { tempFilePath, originalSuffix } = item

    // 根据文件后缀确定文件类型
    let type = 'image' // 默认为图片
    if (['xls', 'xlsx', 'doc', 'docx', 'pdf'].includes(originalSuffix)) {
      type = 'file'
    } else if (['mp4', 'avi', 'mov'].includes(originalSuffix)) {
      type = 'video'
    }

    return {
      correctedPath: tempFilePath,
      type,
      originalSuffix
    }
  })

  const { successList, failList } = await uploadFileSpecial({
    fileList: processedFiles.map((item) => ({
      thumb: item.correctedPath,
      type: item.type,
      url: item.correctedPath,
      suffix: item.originalSuffix
    })),
    sysPlatform: 'MTDS',
    businessType: 'sale-tool-frontend/files'
  })
  if (failList.length > 0) {
    uni.$u.toast(`复制附件失败${failList.length}个`)
  }
  return successList
}

// 上传文件格式校验
export const limitSuffix = (event, suffixList) => {
  const suffix = getFileSuffix(event.file[0].url)
  if (!suffixList.includes(suffix)) {
    Toast(`请上传${suffixList.join('、')}格式的文件`)
    return false
  }
  return true
}
