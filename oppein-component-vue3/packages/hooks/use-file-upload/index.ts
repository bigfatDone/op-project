import type { ModelRef } from 'vue-demi'
import { ref } from 'vue-demi'
import { OssUpload } from '@oppein-lib/op-upload'
import { baseUrlInst, getAppCode } from '@oppein-component-plus/services'
import { getOauth2AccessToken, inBrowser } from '@oppein-component-plus/utils'
import type { UploadUserFile } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useFileDialog } from '@vueuse/core'

interface OssUploadConfig {
  appCode?: string
  subAppCode?: string
  baseURL?: string
  token?: string
  authType?: 0 | 1 // 上传令牌类型 AuthType { PUBLIC = 0, WRITE = 1  } /公有 0 /私有可读写 1
  businessType: string
  sysPlatForm?: string
  accept: string
  acceptTips?: string
  maxSize?: number
  maxLength?: number
}

interface OssUploadResult {
  status: boolean
  uid: number
  file: File
  filename: string
  size: number
  signatureUrl?: string
  name: string // ossKey
  url: string
  suffix: string
}

export interface UploadFile extends UploadUserFile {
  name: string
  suffix: string
  ossKey: string
  path: string
  size: number
  url: string
  file?: File
  filename: string
  checkpointId?: string
  isPause?: boolean
  uploadId?: string
}

export function useOssUpload(config: OssUploadConfig) {
  const { appCode, subAppCode, baseURL, token, sysPlatForm, authType, businessType } = config || {}
  if (!businessType) {
    throw new Error('上传文件必须定义businessType')
  }

  const ossUploader = ref<OssUpload>()

  if (inBrowser) {
    const _code = getAppCode()
    const _token = getOauth2AccessToken()
    const apigateway = baseUrlInst.getBaseUrl().apigateway

    ossUploader.value = new OssUpload({
      appCode: appCode || _code.appCode,
      subAppCode: subAppCode || _code.subAppCode,
      baseURL: baseURL || apigateway,
      token: token || _token || '',
    })
  }

  // 文件上传逻辑
  const loading = ref(false)
  async function ossUpload(file: File): Promise<OssUploadResult> {
    const { appCode: sysAppCode } = getAppCode()

    loading.value = true
    const resData = await ossUploader.value?.uploadFile(
      { file },
      {
        sysPlatform: sysPlatForm || appCode || sysAppCode,
        businessType,
      },
      authType || 0,
    ).finally(() => {
      loading.value = false
    })
    return resData as OssUploadResult
  }

  async function ossMultiPartUpload(file: File, checkpointId: string, callback: (partFile: any) => void) {
    const { appCode: sysAppCode } = getAppCode()
    loading.value = true
    const resData = await ossUploader.value?.multipartUpload(
      file,
      {
        sysPlatform: sysPlatForm || appCode || sysAppCode,
        businessType,
      },
      callback,
      checkpointId,
      authType || 0,
    ).finally(() => {
      loading.value = false
    })
    return resData
  }

  function ossPause() {
    if (ossUploader.value?.__OSS) {
      ossUploader.value?.__OSS.cancel()
    }
  }

  // 文件oss下载逻辑
  async function ossDownLoad(attachment: UploadFile) {
    if (!ossUploader.value) {
      throw new Error('Oss实例未生成')
    }
    const fileName = attachment.filename || attachment.name || attachment.ossKey || attachment.path
    const filePath = attachment.path || attachment.ossKey || attachment.name
    const fileUrl = attachment.url
    if (fileUrl && fileUrl.indexOf('http') === 0) {
      return fileUrl
    }
    const downResult = await ossUploader.value.downloadPath(filePath, fileName, authType || 0)
    return downResult
  }

  return {
    loading,
    ossUploader,

    ossUpload,
    ossMultiPartUpload,
    ossPause,
    ossDownLoad,
  }
}

export function useFileUpload(config: OssUploadConfig, uploadList: ModelRef<UploadFile[], string>) {
  const { accept, acceptTips = '你选择的文件不符合上传规则', maxSize = 50, maxLength = 10 } = config

  const { open, onChange: onTempFileChange } = useFileDialog({
    multiple: false,
    reset: true,
    accept,
  })

  // const emit = defineEmits(['onError'])
  const { ossUpload, ossMultiPartUpload, ossDownLoad, loading, ossPause } = useOssUpload(config)

  const tempFileData = ref<UploadFile>()

  function checkFileBeforeUpload(file: File) {
    const fileType = file.name.split('.')[file.name.split('.').length - 1].toLocaleUpperCase()
    const acceptList = accept.split(',').reduce((accumulator, list) => {
      accumulator.push(list.toLocaleUpperCase())
      return accumulator
    }, [] as string[])

    if (accept && accept !== '*') {
      if (!acceptList.includes(fileType)) {
        ElMessage.info(acceptTips)
        // emit('onError')
        return false
      }
    }
    if (file.size / 1024 / 1024 > maxSize) {
      ElMessage.info(`上传文件不能超过${maxSize}M`)
      // emit('onError')
      return false
    }
    if (+maxLength && uploadList.value?.length >= maxLength) {
      ElMessage.info(`文件最大上传数量限制为${maxLength}`)
      // emit('onError')
      return false
    }
    return true
  }

  /**
   * 单文件上传
   * @param file
   * @returns
   */
  async function uploadFile(file: File, check: boolean = false) {
    if (check) {
      const flag = await checkFileBeforeUpload(file)
      if (!flag)
        return
    }
    const resData = await ossUpload(file)
    if (!resData || !resData.status) {
      return
    }
    const fileData = {
      name: resData.filename,
      suffix: resData.suffix,
      ossKey: resData.signatureUrl || resData.name,
      path: resData.name,
      uid: resData.uid,
      size: resData.size,
      url: resData.signatureUrl || resData.url || '',
      filename: resData.filename,
    }
    uploadList.value = [...uploadList.value, fileData]
  }

  /**
   * 单文件分片上传
   * @param file
   * @param checkpointId
   * @returns
   */
  async function uploadMultiPart(file: File, checkpointId: string = '') {
    const flag = await checkFileBeforeUpload(file)
    if (!flag)
      return
    function handleCheckPointFile(partFile: any) {
      let existFile = uploadList.value?.find(item => item.checkpointId && item.checkpointId === partFile.checkpointId)
      if (existFile) {
        existFile = Object.assign(existFile, partFile)
      }
      else {
        uploadList.value = [...uploadList.value, partFile]
      }
    }

    const resData = await ossMultiPartUpload(file, checkpointId, handleCheckPointFile)

    if (!resData || !resData.status) {
      return
    }

    const fileData = {
      name: resData.filename,
      suffix: resData.suffix,
      ossKey: resData.signatureUrl || resData.name,
      path: resData.name,
      uid: resData.uid,
      size: resData.size,
      url: resData.signatureUrl || resData.url,
      filename: resData.filename,
      fullPath: resData.url,
      isDelete: true,
      isDownload: true,
    }

    const removeCheckPointList = uploadList.value?.filter(x => !x.checkpointId || x.uid !== resData.uid)
    uploadList.value = [...removeCheckPointList || [], fileData]
  }

  /**
   * 暂停分片上传
   */
  async function pauseMultiPartUpload() {
    ossPause()
  }

  /**
   * 恢复分片上传
   */
  async function resumeMultiPartUpload(item: UploadFile) {
    if (item.uploadId) {
      if (!item.file?.name) {
        ElMessageBox.confirm('文件丢失，请选择同一份文件', '提示', {
          confirmButtonText: '确定',
          showCancelButton: false,
          closeOnClickModal: false,
          showClose: false,
          type: 'warning',
        }).then(() => {
          tempFileData.value = item
          tempFileData.value.isPause = true
          open()
        })
      }
    }
  }
  onTempFileChange((file) => {
    if (file && file.length && tempFileData.value) {
      const _file = file[0]
      if (_file.name !== tempFileData.value?.name) {
        ElMessage.error('文件不匹配，请选择同一份文件')
      }
      tempFileData.value.file = _file
      tempFileData.value.isPause = false
      uploadMultiPart(_file, tempFileData.value?.checkpointId)
    }
  })

  /**
   *  下载附件
   * @param attachment
   * @param callback
   */
  async function downloadFile(attachment: UploadFile, callback?: (url: string) => void) {
    if (callback) {
      const downResult = await ossDownLoad(attachment)
      callback(downResult)
    }
    else {
      const downResult = await ossDownLoad(attachment)
      window.open(downResult)
    }
  }

  async function removeFile(item: UploadFile, index?: number) {
    const _index = index || uploadList.value?.findIndex(x => x.uid === item.uid)
    const list = [...(uploadList.value || [])]
    list.splice(_index, 1)
    uploadList.value = list
  }

  return {
    loading,

    uploadFile,
    uploadMultiPart,
    downloadFile,
    removeFile,
    checkFileBeforeUpload,
    pauseMultiPartUpload,
    resumeMultiPartUpload,
  }
}
