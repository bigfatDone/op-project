import { objectToQuery, removeURLParameter } from '@/utils/tools'
import env from '@/utils/env'

export const get720Url = ({ url, marketClassify }) => {
  let _url = url.replaceAll('http:', 'https:')
  _url = url.includes('?') ? `${url}&marketClassify=${marketClassify}` : `${url}?marketClassify=${marketClassify}`
  if (url.includes('www.1pano.com')) {
    const h5params = objectToQuery({
      fromApplication: 'sale-tool',
      pageUrl: encodeURIComponent(_url),
      marketClassify: marketClassify
    })
    const tmp = `${env.aiUrl}/public/#/pages/public/720?${h5params}`
    const page = encodeURIComponent(tmp)
    return {
      is720: true,
      url: page
    }
  } else {
    return {
      is720: false,
      url: url
    }
  }
}

// 处理富文本数据
export const handleJsonContent = (str) => {
  if (!str) {
    return str
  }
  let _str = str
  // 将图片的压缩配置去掉
  _str = _str.replace(/<img [^>]*src=['"]([^'"]+)[^>]*>/gi, function (match, capture) {
    return match.replace(capture, removeURLParameter(capture))
  })
  // 将图片的宽度设置为100%
  _str = _str.replace('661px', '100%') || ''
  // 将图片的src替换为https://
  _str = _str.replace(/<img src=\"\/\//g, '<img mode="widthFix" src="https://')
  _str = _str.replace(/<img/g, '<img style="width:100%;height:auto;display:flex"')
  _str = _str.replace(/<p class="op-align-center"/g, '<p style="text-align: center;"')
  _str = _str.replace(
    /<video class="ql-video" width="100%" style="width:100%/g,
    '<video class="ql-video" width="100%" style="width:100%;height:225px;display:block'
  )
  _str = _str.replace(
    /<section style="display: inline-block;vertical-align: middle;width: 50%;/g,
    '<section style="display: inline-block;vertical-align: middle;width: 100%;'
  )
  _str = _str.replace(/<a/g, '<div')
  _str = _str.replace(/\/a>/g, 'div>')
  // 如果是连续的配置 可能会存在图片打不开的情况
  _str = _str.replaceAll('/noimgwechat_game_small', '')
  return _str
}

// 提取富文本里的视频
export const extractRichtextVideoUrls = (richText) => {
  // 不是字符串不做处理😠
  if (!richText || typeof richText !== 'string') {
    return []
  }

  const videoArr = [] //视频列表
  //识别视频链接
  const arr = richText.split('http')

  arr.forEach((item) => {
    const mp4 = item.lastIndexOf('.mp4')
    const MP4 = item.lastIndexOf('.MP4')
    let urlMatch = null
    if (mp4 > 0) {
      urlMatch = 'http' + item.substring(0, mp4) + '.mp4'
      videoArr.push(urlMatch)
    }
    if (MP4 > 0) {
      urlMatch = 'http' + item.substring(0, MP4) + '.MP4'
      videoArr.push(urlMatch)
    }
  })

  //数组去重
  const videos = new Set(videoArr)

  return [...videos]
}
