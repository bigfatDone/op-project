import hmacSHA1 from 'crypto-js/hmac-sha1'
import Base64 from 'crypto-js/enc-base64'
import { encode } from 'js-base64'
import { formatDate, removeURLParameter } from '@/utils/tools'
import { MAX_FILE_SIZE } from '@/utils/_var'

// import OSS from 'ali-oss'

import env from '@/utils/env.js'
import { request } from '@/services'
import { Toast } from '@/utils/dialog'
import { uploadErrorCollector, uploadErrorReasonKeyValue } from './uploadFilePublic'

const pathConfig = {
  sysPlatform: 'portal',
  businessType: 'customerShow'
}

let aliossConfig = {
  createTime: 0,
  timeout: 87600 // 这个是上传文件时Policy的失效时间
}

const ossTokenConfig = {
  createTime: 0,
  timeout: 20 * 60 * 1000 // 后端设置令牌一小时内有效 前端设置20分钟重新获取
}

const checkTimeOut = function () {
  const now = new Date().getTime()
  return now > ossTokenConfig.createTime + ossTokenConfig.timeout
}

// 默认文件名
const getDefaultFileName = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`

// 检查参数是否存在
const checkRequireOptions = (options) => {
  const emptyOptionKeys = Object.entries(options)
    .filter(([, value]) => !value)
    .map(([key]) => key)

  if (emptyOptionKeys.length > 0) {
    return `缺少必要参数：${emptyOptionKeys.join('、')}`
  }
}

const getPolicyBase64 = (maxFileSize) => {
  const date = new Date()
  date.setHours(date.getHours() + aliossConfig.timeout)
  const srcT = date.toISOString()
  const policyText = {
    expiration: srcT, // 设置该Policy的失效时间，超过这个失效时间之后，就没有办法通过这个policy上传文件了
    conditions: [
      ['content-length-range', 0, maxFileSize] // 设置上传文件的大小限制,5mb
    ]
  }

  const policyBase64 = encode(JSON.stringify(policyText))
  return policyBase64
}

// 获取签名
const getSignature = (policyBase64) => {
  const accesskey = aliossConfig.AccessKeySecret
  const signature = Base64.stringify(hmacSHA1(policyBase64, accesskey))
  return signature
}

let getOssTokenResult = null

// 获取OSS临时令牌
const getOssToken = async () => {
  const { status, data, message } = await request('common/getOssTokenW')

  if (!status) {
    return Toast(message)
  }
  getOssTokenResult = data
  aliossConfig = Object.assign(aliossConfig, data)
  aliossConfig.OSSAccessKeyId = data.appKey
  aliossConfig.AccessKeySecret = data.appSecret
  ossTokenConfig.createTime = new Date().getTime()
}

// 获取私有库临时访问链接
const getPrivateUrl = async (ossKey) => {
  const { status, message, data } = await request('common/getPrivateSignedUrl', { ossKey })
  if (!status) {
    Toast(message)
    return ''
  }

  return data
}

/**
 * 上传图片到阿里云oss
 * @param {String | Object} file 图片的本地资源路径或者本地文件File对象
 * @param {String} dir 表示要传到哪个目录下
 * @param {Number} maxSize 上传图片大小限制，字节数
 * @param {String} fileName 默认采用 `${当前时间戳}-${随机字符}` 方式命名
 * @returns {Promise} 上传结果promise => [err, file：上传成功的文件对象]
 */
export const uploadImage = async ({
  file,
  dir,
  maxSize = MAX_FILE_SIZE,
  fileName = getDefaultFileName()
}) => {
  const checkRequireOptionsMessage = checkRequireOptions({ file, dir })

  if (checkRequireOptionsMessage) {
    return Promise.resolve([{mergeText: checkRequireOptionsMessage}])
  }
  // const dir = `${sysPlatform || pathConfig.sysPlatform}/${businessType || pathConfig.businessType}/${dateStr}/`

  // 上传路径，图片名字可以自行定义
  let aliyunFileKey = `${dir}${fileName}`

  const fileURL = file.url || file
  let oldFileName = ''
  let urlArr = []

  // 修改为可以上传任何文件。
  /* #ifdef MP-WEIXIN */
  urlArr = fileURL.split('.')
  /* #endif */
  /* #ifndef MP-WEIXIN */
  urlArr = file.name.split('.')
  /* #endif */
  if (urlArr.length) {
    // 复制文件功能，excel、doc文件下载后临时链接后缀会变成bin，需重新根据源文件设置
    const suffix = file.suffix || urlArr[urlArr.length - 1]
    aliyunFileKey = `${aliyunFileKey}.${suffix}`
    oldFileName = `${fileName}.${suffix}`
  }

  const aliyunServerURL = env.ossPrivateUrl // OSS地址，需要https
  // const aliyunServerURL = config.imageServerNoCdn // OSS地址，需要https
  const accessid = aliossConfig.OSSAccessKeyId
  const policyBase64 = getPolicyBase64(maxSize)
  const signature = getSignature(policyBase64) // 获取签名

  const uploadParams = {
    url: aliyunServerURL, // 开发者服务器 url
    filePath: fileURL, // 要上传文件资源的路径
    name: 'file', // 必须填file
    formData: {
      key: aliyunFileKey,
      policy: policyBase64,
      OSSAccessKeyId: accessid,
      signature,
      success_action_status: '200',
      'x-oss-security-token': aliossConfig.securityToken
    }
  }

  return new Promise((resolve) => {
    uni.uploadFile({
      ...uploadParams,
     success: async (res)  => {
        if (res.statusCode !== 200) {
          uploadErrorCollector({...file, opCollectId: 'PRIVATE_UPLOAD_FILE_OSS_FAIL' }, res)
          getOssToken()
          resolve([{mergeText: `${res?.statusCode || ''}OSS服务请求失败，请稍候重试`}])
        }

        const url = await getPrivateUrl(aliyunFileKey)
        const urlArr = removeURLParameter(url).split('.')
        const suffix = urlArr[urlArr.length - 1]

        const result = {
          path: aliyunFileKey,
          ossKey: aliyunFileKey,
          url,
          suffix,
          size: file.size,
          sort: file.sort,
          name: file.name || oldFileName
        }

        resolve([null, result])
      },
      fail(err) {
        if (err && err.errno && Object.keys(uploadErrorReasonKeyValue).includes(+err.errno)) {
          err.mergeText = uploadErrorReasonKeyValue[+err.errno]
        }
        uploadErrorCollector({...file, opCollectId: 'PRIVATE_UPLOAD_FILE_FAIL' }, err)
        getOssToken()
        resolve([{mergeText: `${res?.statusCode || ''}OSS服务请求失败，请稍候重试`}])
      }
    })
  })
}

// 上传音频/视频
export const uploadFile = async (type, file, isPrivate=false) => {
  /* if (!getAliossConfig(isPrivate).OSSAccessKeyId) {
    // TODO: 优化存本地，判断过期重新获取
    await getOssToken()
  } */
  if (!aliossConfig.OSSAccessKeyId || checkTimeOut()) {
    await getOssToken()
  }
  // 小程序上传音频只能从路径拿后缀，视频只能从文件名拿后缀
  const options = {
    file: file.path,
    dir: `portal/userCenter/${type}/${formatDate(Date.now(), 'yyyy-MM-dd')}/`,
    fileName: file.fileName,
    suffix: file.suffix,
    type
  }
  const res = await uploadImage(options)
  return res
}

/**
 * 基于uploadImage封装多图上传
 * @param {Array} fileList 图片的本地文件File对象列表，可在对象内定义属性dir, maxSize, fileName作为该文件的上传参数
 * @param {String} dir 表示要传到哪个目录下，该次上传所有文件统一使用，优先使用文件对象内的dir属性
 * @param {Number} maxSize 上传图片大小限制，字节数，该次上传所有文件统一使用，优先使用文件对象内的maxSize属性
 * @returns {Promise} 上传结果promise => [err, { successList：上传成功的文件列表, failList：上传失败的文件列表 }]
 */
export const uploadMultipleImage = async ({
  fileList,
  sysPlatform = "MTDS",
  businessType = "sale-tool-frontend/files",
  maxSize
}) => {
  const dateStr = uni.$u.timeFormat(Date.now(), 'yyyy-mm-dd')
  const dir = `${sysPlatform || pathConfig.sysPlatform}/${businessType || pathConfig.businessType}/${dateStr}/`
  if (!aliossConfig.OSSAccessKeyId || checkTimeOut()) {
    await getOssToken()
    console.log('aliossConfig private', aliossConfig)
  }
  const result = await Promise.all(
    fileList.map(async (item) => {
      const { dir: fileDir, maxSize: fileMaxSize, fileName } = item
      const options = {
        file: item,
        dir: fileDir || dir,
        maxSize: fileMaxSize || maxSize,
        fileName
      }
      const [err, file] = await uploadImage(options)
      if (err) {
        return { ...item, err }
      }
      return file
    })
  )

  const uploadSuccessList = result.filter(({ err }) => !err)
  const uploadFailList = result.filter(({ err }) => err)

  return {
    successList: uploadSuccessList,
    failList: uploadFailList
  }
}
