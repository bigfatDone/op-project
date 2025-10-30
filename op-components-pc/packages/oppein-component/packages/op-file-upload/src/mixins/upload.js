import FileUploadBase from '../utils/index'
import { baseUrlInst, getAppCode } from '~pkg/request-server'
import { getOauth2AccessToken } from '@/helper/utils'
import { inBrowser, isPCWidth } from '@/helper/env'
import { OssUpload } from '@oppein-lib/op-upload'
import Emitter from 'element-ui/src/mixins/emitter'
// TODO: 这里暂时改成commonjs方式引入
export default {
  mixins: [Emitter],
  props: {
    // 文件list
    value: { type: Array, default: () => [] },
    onDownload: { type: Function },
    valueType: { type: String, default: 'array' }
  },
  data() {
    return {
      opUpload: null,
      fileUploadBase: null,
      acceptTips: '你选择的文件不符合上传规则'
    }
  },
  computed: {
    _value: {
      get() {
        if (this.valueType === 'text') {
          return this.value ? JSON.parse(this.value) : []
        } else {
          return this.value ? this.value.map((item) => item) : []
        }
      },
      set(val) {
        if (this.valueType === 'text') {
          this.$emit('input', JSON.stringify(val || []))
        } else {
          this.$emit('input', val)
        }

        if (isPCWidth()) {
          this.dispatch('ElFormItem', 'el.form.change', val)
        }
      }
    }
  },
  methods: {
    init() {
      this.fileUploadBase = new FileUploadBase()
      this.fileUploadBase.setProps(this.props)
      const oauth2AccessToken = getOauth2AccessToken()
      const apigateway = baseUrlInst.getBaseUrl().apigateway
      if (!oauth2AccessToken || !apigateway) {
        throw new Error('上传组件初始化失败, 请检测是否配置完整')
      }
      const _code = getAppCode()
      this.opUpload = new OssUpload({
        appCode: this.appCode || _code.appCode,
        subAppCode: this.subAppCode || _code.subAppCode,
        baseURL: apigateway,
        token: oauth2AccessToken
      })
      this.fileUploadBase.setOpUpload(this.opUpload)
    },
    // oss下载
    async ossDownLoad(item) {
      if (!this.opUpload) {
        throw new Error('Oss实例未生成')
      }
      let fileName = item.filename || item.name || item.ossKey || item.path
      let filePath = item.path || item.ossKey || item.name
      let fileUrl = item.url
      if (fileUrl && fileUrl.indexOf('-private-') != -1) {
        this.fileUploadBase.transferPrivateOss(fileUrl, fileName, (url) => {
          window.open(url)
        })
        return
      }
      if (fileUrl && fileUrl.indexOf('http') === 0) {
        window.open(fileUrl)
        return
      }
      const downResult = await this.opUpload.downloadPath(filePath, fileName, this.authType || 0)
      if (this.onDownload) {
        this.onDownload(item, downResult)
        return
      } else {
        window.open(downResult)
      }
    },
    // oss上传
    async ossUpload(file) {
      const { subAppCode, appCode } = getAppCode()
      if (!this.businessType) {
        throw new Error('上传文件必须定义businessType')
      }
      this.loading = true
      const resData = await this.opUpload.uploadFile(
        file,
        {
          sysPlatform: this.sysPlatForm || appCode,
          businessType: this.businessType
        },
        this.authType
      )
      this.loading = false
      return resData
    },
    // 分片上传
    async ossMultiPartUpload(file, checkpointId, callback) {
      const { subAppCode, appCode } = getAppCode()
      if (!this.businessType) {
        throw new Error('上传文件必须定义businessType')
      }
      this.loading = true
      const resData = await this.opUpload.multipartUpload(
        file,
        {
          sysPlatform: this.sysPlatForm || appCode,
          businessType: this.businessType
        },
        callback,
        checkpointId,
        this.authType
      )
      this.loading = false
      return resData
    },
    // 暂停上传
    ossPause() {
      if (this.opUpload.__OSS) this.opUpload.__OSS.cancel()
    }
  },

  created() {
    if (inBrowser) {
      this.init()
    }
  }
}
