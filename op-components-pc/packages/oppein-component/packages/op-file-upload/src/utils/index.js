import { Base64 } from 'js-base64'
import { baseUrlInst } from '~pkg/request-server'
import { formatOssUrl } from '@oppein-lib/op-upload'
class FileUploadBase {
  constructor() {
    this.ossPath = baseUrlInst.getBaseUrl().ossPath
    this.cdnPath = baseUrlInst.getBaseUrl().cdnPath
    this.props = null
    this.opUpload = null
  }

  /**
   * 设置阿里云path
   * @param {String} ossPath OSS cdn环境
   */
  setOssPath(ossPath) {
    this.ossPath = ossPath
    return this
  }

  /**
   * 设置配置选项
   * @param {Object} props 配置项
   */
  setProps(props) {
    this.props = props
    return this
  }

  /**
   * 设置上传实例
   * @param {Object} opUpload 配置项
   */
  setOpUpload(opUpload) {
    this.opUpload = opUpload
    return this
  }

  /**
   * 兼容处理链接
   * @param {Object} file 后端返回的文件信息
   * @param {String} ossPath OSS cdn环境
   */
  handleSrc(file, config = { cdn: true, compress: false }) {
    const _config = Object.assign(
      {
        cdn: true,
        compress: false
      },
      config
    )

    let url = file[this.props.src] || file?.ossKey || file?.path || file?.url || file?.src || file?.name
    if (!url) {
      return ''
    }
    let formarUrl = ''
    if (_config && _config.cdn) {
      formarUrl = url.substr(0, 4).toLowerCase() === 'http' ? url : this.cdnPath + url
    } else {
      formarUrl = url.substr(0, 4).toLowerCase() === 'http' ? url : this.ossPath + url
    }

    if (_config && _config.compress) {
      // 如果formmatUrl已经有?，则不拼接压缩参数
      if (formarUrl.indexOf('?') == -1) {
        formarUrl += '?x-oss-process=image/resize,m_lfit,h_100,w_100'
      }
    }
    return formatOssUrl(formarUrl)
  }
  async transferPrivateOss(formarUrl, name, callback) {
    let url = formarUrl
    // 兼容私有化
    let filePath
    if (formarUrl.indexOf('-private-') != -1) {
      filePath = formarUrl.split('?')[0].split('.com/')[1]
      url = await this.opUpload.downloadPath(filePath, name, 1)
    }
    callback(url)
  }
  /**
   * 兼容展示名称
   * @param {Objrct} file 后端返回的文件信息
   */
  handleName(file) {
    return file[this.props.name] || file.filename || file.name || file.ossKey || file.path || '未知名称'
  }

  /**
   * 预览附件
   * @param {Object} file 后端返回的文件信息
   */
  openPreview(file, open = true) {
    const previewUrl = `https://fileview.oppein.com/onlinePreview?url=${encodeURIComponent(Base64.encode(this.handleSrc(file)))}`
    if (open) {
      window.open(previewUrl)
    } else {
      return previewUrl
    }
  }

  /**
   * 根据名称获取文件后缀
   * @param {String} fileName 文件名称
   */
  judgSuffix(file) {
    const fileUrl = this.handleSrc(file)
    if (!fileUrl) return ''
    const _url = new URL(fileUrl)
    if (!URL) return ''
    if (!_url || !_url.pathname) return ''
    let fileExt = ''
    if (_url.pathname.split('.').length > 1) {
      fileExt = _url.pathname.split('.')[1] ? _url.pathname.split('.')[1].toLocaleUpperCase() : ''
    } else {
      fileExt = file.name.split('.')[1] ? file.name.split('.')[1].toLocaleUpperCase() : ''
    }
    let imgType = ['PNG', 'JPG', 'JPEG', 'BMP', 'GIF', 'WEBP', 'SVG', 'TIFF']
    let videpType = ['MP4', 'MOV', 'AVI', 'TS', 'RMVB']
    let audioType = ['MP3', 'WAV', 'OGG']
    let type = ''
    if (imgType.indexOf(fileExt) > -1) {
      type = 'IMG'
    } else if (videpType.indexOf(fileExt) > -1) {
      type = 'VIDEO'
    } else if (audioType.indexOf(fileExt) > -1) {
      type = 'AUDIO'
    } else {
      type = fileExt
    }
    return type
  }
  /**
   * 获取文件对应的icon
   * @param {String} file 后端返回的文件信息
   */
  getFileIcon(file) {
    const suffix = this.judgSuffix(file)
    const suffixIcons = {
      IMG: 'icon-image',
      VIDEO: 'icon-shipin',
      DOCX: 'icon-word',
      DOC: 'icon-word',
      WORD: 'icon-word',
      PDF: 'icon-pdf',
      EXCEL: 'icon-Excel',
      PPT: 'icon-ppt',
      XML: 'icon-XML'
    }
    return suffixIcons[suffix] || 'icon-file'
  }
}

export default FileUploadBase
