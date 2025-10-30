import { Toast } from '@/utils/dialog'

// 字符串转时间，兼容ios
export function getDate(value) {
  if (typeof value === 'string') {
    value = value.replace(/-/g, '/')
  }
  return new Date(value)
}

export function datetimePickerFormatter(type, value) {
  if (type === 'year') {
    return `${value}年`
  }
  if (type === 'month') {
    return `${value}月`
  }
  if (type === 'day') {
    return `${value}日`
  }
  if (type === 'hour') {
    return `${value}时`
  }
  if (type === 'minute') {
    return `${value}分`
  }
  return value
}

// 计算两个时间差
export function diffTimes(end, now = new Date(), type = 'day') {
  const typeSet = {
    day: 1000 * 60 * 60 * 24
  }
  const dEnd = typeof end === 'string' ? this.getDate(end).getTime() : typeof end === 'number' ? end : end.getTime()
  const dNow = typeof now === 'string' ? this.getDate(now).getTime() : typeof now === 'number' ? now : now.getTime()
  const times = dNow - dEnd
  return Math.floor(times / typeSet[type])
}

/**
 * 检查手机号
 * @param value 手机号
 * */
export function checkMobile(value) {
  return /^1(3|4|5|6|7|8|9)\d{9}$/.test(value)
}

/**
 * 获取图片信息
 * @param url 远程图片url，需要再白名单内
 * @return 图片本地信息
 * */
export function getImageInfo(url) {
  return new Promise((resolve, reject) => {
    uni.getImageInfo({
      src: url,
      success: function (resp) {
        resolve(resp)
      },
      fail: function (err) {
        reject(err)
      }
    })
  })
}

// 绘制圆角矩形
export function drawRoundedRect(ctx, x, y, width, height, radius, color = '#ffffff') {
  ctx.beginPath()
  ctx.fillStyle = color
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.arc(x + width - radius, y + radius, radius, 1.5 * Math.PI, 2 * Math.PI)
  ctx.lineTo(x + width, y + height - radius)
  ctx.arc(x + width - radius, y + height - radius, radius, 0, 0.5 * Math.PI)
  ctx.lineTo(x + radius, y + height)
  ctx.arc(x + radius, y + height - radius, radius, 0.5 * Math.PI, 1 * Math.PI)
  ctx.lineTo(x, y + radius)
  ctx.arc(x + radius, y + radius, radius, 1 * Math.PI, 1.5 * Math.PI)
  ctx.fill()
  ctx.closePath()
  ctx.clip()
}

// 画圆形
export function drawCircle(ctx, x, y, r, color = '#ffffff') {
  ctx.beginPath()
  ctx.fillStyle = color
  ctx.arc(x, y, r, 0, 2 * Math.PI)
  ctx.fill()
  ctx.strokeStyle = color
  ctx.stroke()
  ctx.closePath()
}

/**
 * 保存图片到手机相册
 * */
export function saveDraw(filePath) {
  uni.saveImageToPhotosAlbum({
    filePath,
    success: (res) => {
      Toast('保存成功！')
    },
    fail: (err) => {
      // 如果是授权失败，则跳转授权设置页面
      if (err.errMsg === 'saveImageToPhotosAlbum:fail auth deny') {
        uni.showModal({
          title: '提示',
          content: '若点击不授权，将无法使用保存图片功能',
          cancelText: '不授权',
          cancelColor: '#999',
          confirmText: '去授权',
          confirmColor: '#f94218',
          success: (res) => {
            if (res.confirm) {
              uni.openSetting({
                success(res) {}
              })
            } else if (res.cancel) {
              console.log('用户点击取消')
            }
          }
        })
      } else {
        Toast('保存失败！')
      }
    }
  })
}
