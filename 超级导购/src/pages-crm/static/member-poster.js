import env from '@/utils/env'
import { OP_UC_MP_NAME, OP_UC_MP_APPID, OP_OBOLI_MP_NAME, OP_OBOLI_MP_APPID, OP_OBONI_MP_NAME, OP_OBONI_MP_APPID } from '@/utils/_var'
import { request } from '@/services'
import { asyncdDelay, objectToQuery, handleShareCommonData } from '@/utils/tools'
import { getCurrentPageParam, getImageInfo } from '@/utils/uniapi'

// envVersion	string 非必须 要打开的小程序版本。正式版为 RELEASE，体验版为 TRIAL，开发版为 DEVELOP，不传默认正式版
const envVersion = env.envVersion.toLocaleUpperCase()

async function _draw(drawData, userInfo, $vue) {
  const posterWidth = $vue.posterWidth
  const posterHeight = $vue.posterHeight
  const ctx = uni.createCanvasContext('postCanvas', $vue)
  // 绘制圆角矩形
  drawRoundedRect(ctx, 0, 0, posterWidth, posterHeight, 15)
  // 画背景图
  const image = await getImageInfo(drawData.image)
  const scale = image.width / image.height
  // 背景图的高度
  const bgHeight = posterWidth / scale
  ctx.fillStyle = '#000'
  ctx.drawImage(image.path, 0, 0, posterWidth, bgHeight)
  // 画小程序码
  const qrcode = await getImageInfo(drawData.qrcodeUrl)
  const { screenWidth } = uni.getSystemInfoSync()
  // 把rpx转换为px
  const lengthCalc = (designLength) => designLength * (screenWidth / 750)
  ctx.drawImage(qrcode.path, lengthCalc(123), lengthCalc(511), lengthCalc(150), lengthCalc(150))
  ctx.draw()
}

export function draw(drawData, userInfo, $vue) {
  return new Promise(async (resolve, reject) => {
    await _draw(drawData, userInfo, $vue)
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
