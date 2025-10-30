import useVModel from '@/hooks/useVModel'
import { ref, toRefs } from 'vue-demi'
import FileUploadBase from '@/helper/fileUploadBase'
import { getOauth2AccessToken } from '@/helper/utils'
import { baseUrlInst, getAppCode } from '~pkg/request-server'
import { OssUpload } from '@oppein-lib/op-upload'
import { inBrowser } from '@/helper/env'

export const fileProps = {
  props: {
    type: Object,
    default: () => {
      return {
        name: 'name',
        src: 'ossKey'
      }
    }
  },
  value: { type: Array, default: () => [] },
  // 文件上传系统标识
  sysPlatForm: { type: String },
  // 文件上传业务标识
  businessType: { type: String, require: true },
  authType: { type: [Number, String], default: 0 }, // 上传令牌类型 AuthType { PUBLIC = 0, WRITE = 1  } /公有 0 /私有可读写 1
  signatureOption: {
    type: Object,
    default: () => null // { expires: <number> 过期时间，默认1800s process: <string> 图片处理参数 }
  },
  multiPart: {
    type: Boolean,
    default: false
  }
}

export function useFileUpload(props, onDownload) {
  const loading = ref(false)
  const opUpload = ref(null)
  const fileUploadBase = ref(null)

  const acceptTips = ref('你选择的文件不符合上传规则')

  function init() {
    fileUploadBase.value = new FileUploadBase()
    fileUploadBase.value.setProps(props.props)
    const oauth2AccessToken = getOauth2AccessToken()
    const apigateway = baseUrlInst.getBaseUrl().apigateway
    if (!oauth2AccessToken || !apigateway) {
      throw new Error('上传组件初始化失败, 请检测是否配置完整')
    }
    const _code = getAppCode()
    opUpload.value = new OssUpload({
      appCode: props.appCode || _code.appCode,
      subAppCode: props.subAppCode || _code.subAppCode,
      baseURL: apigateway,
      token: oauth2AccessToken
    })
  }

  async function ossDownLoad(item) {
    if (!opUpload.value) {
      throw new Error('Oss实例未生成')
    }
    let fileName = item.filename || item.name || item.ossKey || item.path
    let filePath = item.path || item.ossKey || item.name
    const downResult = await opUpload.value.downloadPath(filePath, fileName, props.authType || 0)
    if (onDownload && typeof onDownload === 'function') {
      onDownload(item, downResult)
      return
    } else {
      window.open(downResult)
    }
  }

  // oss上传
  async function ossUpload(file) {
    const { subAppCode, appCode } = getAppCode()
    if (!props.businessType) {
      throw new Error('上传文件必须定义businessType')
    }
    loading.value = true
    const resData = await opUpload.value.uploadFile(
      file,
      {
        sysPlatform: props.sysPlatForm || appCode,
        businessType: props.businessType
      },
      props.authType
    )
    loading.value = false
    return resData
  }

  async function ossMultiPartUpload(file, checkpointId, callback) {
    const { subAppCode, appCode } = getAppCode()
    if (!props.businessType) {
      throw new Error('上传文件必须定义businessType')
    }
    loading.value = true
    const resData = await opUpload.value.multipartUpload(
      file,
      {
        sysPlatform: props.sysPlatForm || appCode,
        businessType: props.businessType
      },
      callback,
      checkpointId,
      props.authType
    )
    loading.value = false
    return resData
  }

  // 暂停上传
  function ossPause() {
    if (opUpload.value.__OSS) opUpload.value.__OSS.cancel()
  }

  if (inBrowser) {
    init()
  }

  return {
    init,
    ossDownLoad,
    ossPause,
    ossUpload,
    ossMultiPartUpload,
    fileUploadBase
  }
}
