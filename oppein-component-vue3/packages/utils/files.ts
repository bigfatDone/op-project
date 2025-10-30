import { Base64 } from 'js-base64'
import { formatOssUrl } from '@oppein-lib/op-upload'
import type { UploadUserFile } from 'element-plus'
import { baseUrlInst } from '@oppein-component-plus/services'

interface OriginalUploadFile extends UploadUserFile {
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

interface UploadFile extends OriginalUploadFile {
  [key: string]: any
}

/**
 *  处理文件路径
 * @param file 文件对象
 * @param config  配置项
 * @returns 文件路径
 */
export function handleSrc(file: UploadFile | string, config: { cdn?: boolean, compress?: boolean, srcKey?: string } = {}): string {
  const cdnPath = baseUrlInst.getBaseUrl().cdnPath
  const ossPath = baseUrlInst.getBaseUrl().ossPath
  const { cdn = true, compress = false, srcKey = 'ossKey' } = config
  let url = ''
  if (typeof file === 'string') {
    url = file
  }
  else {
    url = file[srcKey] || file?.ossKey || file?.path || file?.url
  }
  if (!url) {
    return ''
  }
  let formatUrl = ''
  if (cdn) {
    formatUrl = url.substr(0, 4).toLowerCase() === 'http' ? url : cdnPath + url
  }
  else {
    formatUrl = url.substr(0, 4).toLowerCase() === 'http' ? url : ossPath + url
  }

  if (compress) {
    // 如果formatUrl已经有?，则不拼接压缩参数
    if (!formatUrl.includes('?')) {
      formatUrl += '?x-oss-process=image/resize,m_lfit,h_100,w_100'
    }
  }

  return formatOssUrl(formatUrl)
}

type FileType = 'IMG' | 'VIDEO' | 'AUDIO' | 'OTHER' | 'NONE'

/**
 *  判断文件类型
 * @param file 文件对象
 * @returns 文件类型
 */
export function judgeSuffix(file: UploadFile | string): FileType {
  let fileUrl = ''
  fileUrl = handleSrc(file)
  if (!fileUrl)
    return 'NONE'
  const _url = new URL(fileUrl)
  if (!URL)
    return 'NONE'
  if (!_url || !_url.pathname)
    return 'NONE'
  let fileExt = ''
  if (_url.pathname.split('.').length > 1) {
    // 先清除路径中的参数
    const _newUrl = _url.pathname.split('?')[0]
    const _urlArr = _newUrl.split('.')
    fileExt = _newUrl.split('.')[_urlArr.length - 1] ? _newUrl.split('.')[1].toLocaleUpperCase() : ''
  }
  const imgType = ['PNG', 'JPG', 'JPEG', 'BMP', 'GIF', 'WEBP', 'SVG', 'TIFF']
  const videoType = ['MP4', 'MOV', 'AVI', 'TS', 'RMVB']
  const audioType = ['MP3', 'WAV', 'OGG']
  let type: FileType = 'NONE'
  if (imgType.includes(fileExt)) {
    type = 'IMG'
  }
  else if (videoType.includes(fileExt)) {
    type = 'VIDEO'
  }
  else if (audioType.includes(fileExt)) {
    type = 'AUDIO'
  }
  else {
    type = 'OTHER'
  }
  return type
}

export function openPreview(file: UploadFile, open = true) {
  const previewUrl = `https://fileview.oppein.com/onlinePreview?url=${encodeURIComponent(Base64.encode(handleSrc(file)))}`
  if (open) {
    window.open(previewUrl)
  }
  else {
    return previewUrl
  }
}
