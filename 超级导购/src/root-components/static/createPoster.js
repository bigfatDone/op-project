import env from '@/utils/env'
import { OP_UC_MP_NAME, OP_UC_MP_APPID, OP_OBOLI_MP_NAME, OP_OBOLI_MP_APPID, OP_OBONI_MP_NAME, OP_OBONI_MP_APPID } from '@/utils/_var'
import { request } from '@/services'
import { asyncdDelay, objectToQuery, handleShareCommonData } from '@/utils/tools'
import { getCurrentPageParam, getImageInfo } from '@/utils/uniapi'
import { login } from '@/services/apis/common'

// envVersion	string 非必须 要打开的小程序版本。正式版为 RELEASE，体验版为 TRIAL，开发版为 DEVELOP，不传默认正式版
const envVersion = env.envVersion.toLocaleUpperCase()

/**
 * 绘画海报，携带个人中心二维码 20230504之前的海报
 * @param articleData 文章信息
 * @return void
 */
async function _draw20230504(articleData, userInfo, $vue) {
  const screenInfo = uni.getSystemInfoSync()
  let screenWidth = screenInfo.screenWidth
  if (screenWidth > 750) {
    screenWidth = 375
  }
  const lengthCalc = (designLength) => designLength * (screenWidth / 750)
  const content = {
    width: lengthCalc(535),
    height: 0,
    innerWidth: lengthCalc(450),
    innerHeight: 0,
    radius: lengthCalc(12),
    color: '#ffffff',
    rotate: (2.5 * Math.PI) / 180,
    marginTop: lengthCalc(65),
    marginBottom: lengthCalc(45),
    marginX: lengthCalc(43),
    paddingTop: lengthCalc(107),
    paddingBottom: lengthCalc(133),
    paddingX: lengthCalc(15),
    gapSize: lengthCalc(9),
    qrcodeCenterX: lengthCalc(376),
    qrcodeCenterY: 0,
    qrcodeOuterRadius: lengthCalc(90),
    fontSize: `${Math.round(lengthCalc(24))}px`,
    dash: [lengthCalc(6), lengthCalc(3)],
    cutParams: []
  }
  const imageWidth = content.innerWidth - 2 * content.paddingX
  // 获取图片 计算实际高度
  const image = await getImageInfo(articleData.image)
  let scale = image.width / image.height
  if (articleData.biType === 'activity') {
    if (scale > 2) {
      scale = 2
      content.cutParams.push((image.width - image.height * scale) / 2, 0, image.height * scale, image.height)
    } else if (scale < 2 / 3) {
      scale = 2 / 3
      // 宽：高如果1<1.5，根据宽度最大值，按照1.5倍自上而下裁剪高度
      content.cutParams.push(0, 0, image.width, image.width / scale)
    }
  } else if (scale > 1.5) {
    scale = 1.5
    content.cutParams.push((image.width - image.height * scale) / 2, 0, image.height * scale, image.height)
  } else if (scale < 2 / 3) {
    scale = 2 / 3
    content.cutParams.push(0, (image.height - image.width / scale) / 2, image.width, image.width / scale)
  }
  const imageHeight = imageWidth / scale
  // 计算canvas实际高度
  content.innerHeight = imageHeight + content.paddingTop + content.paddingBottom
  content.height = content.innerHeight + content.marginTop + content.marginBottom
  content.qrcodeCenterY = content.marginTop + content.paddingTop + imageHeight + lengthCalc(40)

  const ctx = uni.createCanvasContext('postCanvas', $vue)

  // 背景色
  const gradient = ctx.createLinearGradient(0, 0, 0, content.height)
  gradient.addColorStop(0, '#FC8D2D')
  gradient.addColorStop(1, '#ED532A')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, content.width, content.height)

  ctx.strokeStyle = 'transparent' // 画笔颜色：透明

  // 实际内容框偏移半透明白色背景
  // 先将画布中心点平移到(0, 0)，再旋转画布，再把半透明底画出来，再还原旋转，还原平移
  const dx = content.width / 2,
    dy = (content.height - 5) / 2 // 计算平移距离
  ctx.translate(dx, dy) // 先将画布中心点平移到(0, 0)
  ctx.rotate(-content.rotate) // 再旋转画布
  drawRoundedRect(ctx, -content.innerWidth / 2, -content.innerHeight / 2, content.innerWidth, content.innerHeight, content.radius) // 构造矩形路径
  ctx.fillStyle = 'rgba(255,255,255,0.45)' // 填充半透明白色
  ctx.fill() // 立即填充
  ctx.stroke() // 立即画出
  ctx.rotate(content.rotate) // 还原旋转
  ctx.translate(-dx, -dy) // 还原平移

  // 实际内容白色邮票形状
  drawRoundedRectWithGap(
    ctx,
    content.marginX,
    content.marginTop,
    content.innerWidth,
    content.innerHeight,
    content.radius,
    content.paddingTop - content.paddingX,
    content.gapSize
  )
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.stroke()

  // 上方文字
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ctx.font = `italic bold ${content.fontSize} PingFangSC-Medium`
  ctx.fillStyle = '#333333'

  const titleList = (articleData.topTitle || articleData.title || '').split('\n').filter((x) => x !== '')
  if (titleList.length === 0) {
    ctx.fillText('导购签单，快人一步', content.width / 2, content.marginTop + (content.paddingTop - content.paddingX) / 2)
  } else {
    const lineHeight = lengthCalc(36)
    const firstLinePlace = ((titleList.length - 1) * lineHeight) / 2
    const centerX = content.width / 2,
      centerY = content.marginTop + (content.paddingTop - content.paddingX) / 2
    for (let i = 0; i < titleList.length; i++) {
      ctx.fillText(titleList[i], centerX, centerY - firstLinePlace + i * lineHeight, imageWidth)
    }
  }

  const imageX = content.marginX + content.paddingX,
    imageY = content.marginTop + content.paddingTop

  // 上方虚线
  ctx.beginPath()
  ctx.strokeStyle = '#CFCFCF'
  ctx.moveTo(imageX + content.gapSize, imageY - content.paddingX)
  ctx.setLineDash(content.dash)
  ctx.lineWidth = 1
  ctx.lineTo(imageX + imageWidth - content.gapSize, imageY - content.paddingX)
  ctx.stroke()

  // 实际传入绘图
  ctx.drawImage(image.path, ...content.cutParams, imageX, imageY, imageWidth, imageHeight)
  // 实际绘图后裁剪圆角
  ctx.strokeStyle = 'transparent' // 画笔颜色：透明
  ctx.fillStyle = '#fff' // 坐标计算过程中 可能产生了小数，所以未能完全覆盖需要往后移1像素
  drawRadiusPatch(ctx, imageX - 1, imageY - 1, content.radius, 'top-left')
  ctx.fill()
  drawRadiusPatch(ctx, imageX + imageWidth + 1, imageY - 1, content.radius, 'top-right')
  ctx.fill()
  drawRadiusPatch(ctx, imageX - 1, imageY + imageHeight + 1, content.radius, 'bottom-left')
  ctx.fill()
  drawRadiusPatch(ctx, imageX + imageWidth + 1, imageY + imageHeight + 1, content.radius, 'bottom-right')
  ctx.fill()
  ctx.stroke()

  // 左下方文字
  const textLeft = content.marginX + content.paddingX * 2
  const textTop = content.marginTop + content.paddingTop + imageHeight + content.paddingBottom / 2 - lengthCalc(18)
  ctx.textAlign = 'left'
  ctx.font = `bold ${content.fontSize} PingFangSC-Medium`
  ctx.fillStyle = '#161616'
  ctx.fillText('长按识别小程序', textLeft, textTop)
  ctx.font = `normal ${content.fontSize} PingFangSC-Regular`
  ctx.fillStyle = '#383838'
  ctx.fillText('查看更多精彩内容', textLeft, textTop + lengthCalc(36))

  // 二维码占位白色盖住图片部分
  ctx.strokeStyle = 'transparent' // 画笔颜色：透明
  ctx.beginPath()
  ctx.moveTo(content.qrcodeCenterX, content.qrcodeCenterY - content.qrcodeOuterRadius)
  ctx.arc(content.qrcodeCenterX, content.qrcodeCenterY, content.qrcodeOuterRadius, 0 * Math.PI, 2 * Math.PI)
  ctx.closePath()
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.stroke()

  // 小程序码 二维码渲染
  const qrcodeRes = await qrCodeCreate(articleData)
  let qrcode // = `/static/${this.$projectConfig.dir}/qrcode.jpg`
  if (qrcodeRes.qrcodeUrl) {
    qrcode = await getImageInfo(env.ossUrl + '/' + qrcodeRes.qrcodeUrl)
  }
  const codeWidth = (content.qrcodeOuterRadius - lengthCalc(8)) * 2
  ctx.drawImage(qrcode.path, content.qrcodeCenterX - codeWidth / 2, content.qrcodeCenterY - codeWidth / 2, codeWidth, codeWidth)

  ctx.stroke()
  ctx.draw()
}

export function draw(articleData, userInfo, $vue) {
  return new Promise(async (resolve, reject) => {
    await _draw20230504(articleData, userInfo, $vue)
    // 等待画图完成
    /* #ifdef MP-WEIXIN */
    await asyncdDelay(200)
    /* #endif */
    /* #ifndef MP-WEIXIN */
    await asyncdDelay(500)
    /* #endif */

    // 画布转成图片
    uni.canvasToTempFilePath(
      {
        canvasId: 'postCanvas',
        success: (res) => {
          // this.posterUrl = res.tempFilePath
          resolve(res.tempFilePath)
        },
        fail: function (err) {
          // console.log('canvasToTempFilePath', err)
          reject(err)
        }
      },
      $vue
    )
  })
}

async function _findpageDraw(findpageData, userInfo, $vue) {
  const posterWidth = $vue.posterWidth
  const posterHeight = $vue.posterHeight
  const ctx = uni.createCanvasContext('postCanvas', $vue)
  // 绘制圆角矩形
  drawRoundedRect(ctx, 0, 0, posterWidth, posterHeight, 15)
  ctx.fillStyle = '#fff'
  ctx.fill()
  // 画背景图
  const image = await getImageInfo(findpageData.image)
  const scale = image.width / image.height
  // 背景图的高度
  const bgHeight = posterWidth / scale
  // 画布的横向中心点
  const posterXcenter = posterWidth / 2
  ctx.drawImage(image.path, 0, 0, posterWidth, bgHeight)
  // 画小程序码图
  // 画一个放小程序码的白色背景的圆型
  // 小程序码的宽度
  const codeWidth = (posterWidth - 80) * 0.4
  // 小程序码的半径
  const codeRadius = codeWidth / 2
  ctx.beginPath()
  ctx.arc(posterXcenter, bgHeight, codeRadius, 0, 2 * Math.PI)
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.strokeStyle = '#fff'
  ctx.stroke()
  // 画小程序码
  const qrcodeRes = await qrCodeCreate(findpageData)
  let qrcode
  if (qrcodeRes.qrcodeUrl) {
    qrcode = await getImageInfo(env.ossUrl + '/' + qrcodeRes.qrcodeUrl)
  }
  ctx.drawImage(qrcode.path, posterXcenter - codeRadius, bgHeight - codeRadius, codeWidth, codeWidth)

  const textStartPosition = bgHeight + codeRadius + 20
  ctx.fillStyle = '#666'
  ctx.setFontSize(12)
  ctx.setTextAlign('center')
  ctx.fillText('扫码查看海量案例', posterXcenter, textStartPosition)

  ctx.fillStyle = '#333'
  ctx.setFontSize(16)
  ctx.fillText('欧派家居集团', posterXcenter, textStartPosition + 30)

  ctx.setFontSize(13)
  ctx.fillText('会员积分 | 甄选好物', posterXcenter, textStartPosition + 60)
  ctx.fillText('海量案例 | 装修话题', posterXcenter, textStartPosition + 60 + 25 * 1)
  ctx.fillText('优惠活动 | 直播爆品', posterXcenter, textStartPosition + 60 + 25 * 2)
  ctx.fillText('微信扫码 | 立享特权', posterXcenter, textStartPosition + 60 + 25 * 3)

  ctx.fillStyle = '#666'
  ctx.setFontSize(12)
  ctx.fillText(`${userInfo.orgName} | ${userInfo.name}`, posterXcenter, textStartPosition + 60 + 115)

  ctx.draw()
}

export function findpageDraw(findpageData, userInfo, $vue) {
  return new Promise(async (resolve, reject) => {
    await _findpageDraw(findpageData, userInfo, $vue)
    // 等待画图完成
    /* #ifdef MP-WEIXIN */
    await asyncdDelay(200)
    /* #endif */
    /* #ifndef MP-WEIXIN */
    await asyncdDelay(500)
    /* #endif */

    // 画布转成图片
    uni.canvasToTempFilePath(
      {
        canvasId: 'postCanvas',
        success: (res) => {
          // this.posterUrl = res.tempFilePath
          resolve(res.tempFilePath)
        },
        fail: function (err) {
          // console.log('canvasToTempFilePath', err)
          reject(err)
        }
      },
      $vue
    )
  })
}

// 绘制圆角矩形
function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.arc(x + width - radius, y + radius, radius, 1.5 * Math.PI, 2 * Math.PI)
  ctx.lineTo(x + width, y + height - radius)
  ctx.arc(x + width - radius, y + height - radius, radius, 0, 0.5 * Math.PI)
  ctx.lineTo(x + radius, y + height)
  ctx.arc(x + radius, y + height - radius, radius, 0.5 * Math.PI, 1 * Math.PI)
  ctx.lineTo(x, y + radius)
  ctx.arc(x + radius, y + radius, radius, 1 * Math.PI, 1.5 * Math.PI)
}

// 绘制带类似邮票凹陷的圆角矩形
function drawRoundedRectWithGap(ctx, x, y, width, height, radius, gapTop, gapSize) {
  // ctx.strokeStyle = "#000" // 画笔颜色：透明
  ctx.beginPath()
  ctx.moveTo(x + radius, y) // 左上圆角后
  ctx.lineTo(x + width - radius, y) // 右上圆角前
  ctx.arc(x + width - radius, y + radius, radius, 1.5 * Math.PI, 2 * Math.PI) // 右上角
  // 右边凹陷位置
  ctx.lineTo(x + width, y + gapTop - gapSize)
  ctx.arc(x + width, y + gapTop, gapSize, 1.5 * Math.PI, 0.5 * Math.PI, true)
  // 右边凹陷位置 - end
  ctx.lineTo(x + width, y + height - radius) // 右下圆角前
  ctx.arc(x + width - radius, y + height - radius, radius, 0, 0.5 * Math.PI) // 右下角
  ctx.lineTo(x + radius, y + height) // 左下圆角前
  ctx.arc(x + radius, y + height - radius, radius, 0.5 * Math.PI, 1 * Math.PI) // 左下角
  // 左边凹陷位置
  ctx.lineTo(x, y + gapTop + gapSize)
  ctx.arc(x, y + gapTop, gapSize, 0.5 * Math.PI, 1.5 * Math.PI, true)
  // 左边凹陷位置 - end
  ctx.lineTo(x, y + radius) // 左上圆角前
  ctx.arc(x + radius, y + radius, radius, 1 * Math.PI, 1.5 * Math.PI) // 左上角
  ctx.closePath()
  // ctx.stroke();
}

// 绘制纯色圆角切角补丁
function drawRadiusPatch(ctx, x, y, radius, type) {
  // ctx.strokeStyle = '#000' // 画笔颜色：透明
  // radius = 20 // test
  // ctx.setLineDash([])
  ctx.beginPath()
  ctx.moveTo(x, y) // 切角顶点
  switch (type) {
    case 'top-left':
      ctx.lineTo(x + radius, y) // 先画横，再画弧
      ctx.arc(x + radius, y + radius, radius, 1.5 * Math.PI, 1 * Math.PI, true)
      break
    case 'top-right':
      ctx.lineTo(x - radius, y)
      ctx.arc(x - radius, y + radius, radius, 1.5 * Math.PI, 2 * Math.PI)
      break
    case 'bottom-left':
      ctx.lineTo(x + radius, y)
      ctx.arc(x + radius, y - radius, radius, 0.5 * Math.PI, 1 * Math.PI)
      break
    case 'bottom-right':
      ctx.lineTo(x - radius, y)
      ctx.arc(x - radius, y - radius, radius, 0.5 * Math.PI, 0 * Math.PI, true)
      break
    default:
  }
  ctx.lineTo(x, y) // 回到切角顶点

  ctx.closePath()
  // ctx.stroke();
}

/**
 * 创建当前文章关联小程序码
 *
 */
export function qrCodeCreate(query = {}, options = {}) {
  const pageParam = getCurrentPageParam()
  const isOboli = query?.isOboli === 'yes' || pageParam?.marketClassify === 'ouboli' || query?.brandCode === 'OBL'
  const isOboni = query?.isOboni === 'yes' || pageParam?.marketClassify === 'ouboni' || query?.brandCode === 'OBN'
  const limitBack = query?.limitBack
  const shareData = handleShareCommonData(query, true, { isOboli })
  shareData?.shareType === 'customerFavorite' && (shareData.shareType = 'caseList')
  let _sharePage = query?.sharePage || 'pages/discover/Find'
  if (query?.fromPage === 'findpage') {
    _sharePage = 'pages/discover/Find'
  }
  let _shareName = OP_UC_MP_NAME
  let _appId = OP_UC_MP_APPID

  const shareConfig = {
    // 案例 案例需要跳转到首页 再跳转到详情
    case: {
      pathOboli: 'pages/ouboli/caseInfoPlugin/Index',
      pathOboni: 'pages-sale-tool/case/info/index'
    },
    honorWall: {
      path: 'pages/saleTool/pages-business/honor-wall/detail',
      pathOboli: 'pages/saleTool/pages-business/honor-wall/detail',
      pathOboni: 'pages-discover/honor-wall/detail'
    },
    customerFavorite: {
      pathOboli: 'pages/ouboli/home/Index',
      pathOboni: 'pages/main/home/index'
    },
    material: {
      pathOboli: 'pages-common/mcs-article-detail/index',
      pathOboni: 'pages-common/mcs-article-detail/index'
    },
    'sale-tool-activity': {
      pathOboli: 'pages-common/mcs-article-detail/index',
      pathOboni: 'pages-common/mcs-article-detail/index'
    },
    'sale-tool-video': {
      pathOboli: 'pages/ouboli/caseInfoPlugin/pages-video/video/index',
      pathOboni: 'pages-sale-tool/video/video/index'
    },
    product: {
      pathOboli: 'pages/ouboli/caseInfoPlugin/good-things/detail-ouboli',
      pathOboni: 'pages-sale-tool/good-things/detail'
    }
  }
  const _shareData = (query?.shareType && shareConfig[query?.shareType]) || null

  if (query?.shareType === 'honorWall') {
    _sharePage = _shareData?.path
    // 海报分享属C端打开
    shareData.isC = 'yes'
  }

  // 欧铂丽二维码
  if (isOboli) {
    _shareName = OP_OBOLI_MP_NAME
    _appId = OP_OBOLI_MP_APPID
    _sharePage = _shareData?.pathOboli || 'pages/ouboli/home/Index'
    query?.fromPage === 'findpage' && (_sharePage = 'pages/ouboli/caseInfoPlugin/FindPage')
    shareData.toApplication = 'ihome-mp'
    shareData.hideFootMenu = 'no'
    shareData.isMpShare = 'no'
    switch (limitBack) {
      case 'CMS_DECORATE_SMALL_CLASS':
        _sharePage = 'pages/ouboli/case/ClassifyList'
        shareData.columnId = process?.env?.VUE_APP_NODE_ENV_TYPE?.toLowerCase() === 'pro' ? '1555383116955910145' : '1552569458782208001'
        shareData.title = '装修话题'
        break
      case 'TEMPLATE_CASE':
      case 'CMS_MEIJIAGUAN':
        _sharePage = 'pages/ouboli/case/Index'
        break
      case '720':
        _sharePage = `pages/ouboli/case/Index`
        shareData.toApplication = 'ihome-mp'
        break
      default:
    }
    if (query.fromFindpageToModule === 'good-things-two-list') {
      _sharePage = 'pages/ouboli/home/Index'
    }
  }

  // 欧铂尼二维码
  if (isOboni) {
    _shareName = OP_OBONI_MP_NAME
    _appId = OP_OBONI_MP_APPID
    _sharePage = (_shareData && _shareData?.pathOboni) || 'pages/main/find/index'
    query?.fromPage === 'findpage' && (_sharePage = 'pages/main/find/index')
    shareData.toApplication = 'ouboni-mp'
  }

  // 单独设置的页面
  if (query?.sharePage && query?.shareType === 'singlePage') {
    _sharePage = query?.sharePage || shareConfig
  }

  const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
  console.info(`%c生成海报分享 跳转应用： ${_shareName}`, consoleStyle)
  console.info(`%c生成海报分享 sharePage： ${_sharePage}`, consoleStyle)
  console.info(`%c生成海报分享 extraData： ${objectToQuery(shareData)}`, consoleStyle)
  console.info(`%c生成海报分享 extraData： ${JSON.stringify(shareData)}`, consoleStyle)

  const originalScene = JSON.stringify(shareData)
  const data = {
    encrypt: true,
    appid: _appId,
    page: _sharePage,
    originalScene,
    envVersion,
    width: 500,
    autoColor: false,
    isHyaline: true,
    lineColorR: 1,
    lineColorG: 1,
    lineColorB: 1,
    ...options
  }
  // 接口文档 http://10.10.1.244:3000/project/43/interface/api/3946
  return request('common/qrCodeCreate', data).then((res) => {
    return res.data || { qrcodeUrl: '' }
  })
}
