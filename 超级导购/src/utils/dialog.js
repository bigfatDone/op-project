/**
 * 二次封装弹窗提示类操作
 * toast、modal、alert、confirm、loading、hideLoading
 */
import { isFunction, isString, isUndefined } from './tools'

function uniToast(opts) {
  const config = {
    title: opts.msg,
    icon: opts.icon || 'none',
    duration: opts.duration
  }

  // uni.showToast会被 uni.hideLoading() 隐藏掉 所以这里加个延时
  setTimeout(() => {
    uni.showToast(config)
  }, 0)

  if (opts.next && typeof opts.next === 'function') {
    setTimeout(opts.next, config.duration)
  }
}

export function randomSureText() {
  const list = ['确定', '好的', '收到', '了解了', '知道了', '明白了', '懂了']
  const r = Math.floor(Math.random() * list.length)
  return list[r]
}

// Toast 消息提示框
export function Toast(msg, duration = 2000, next) {
  if (isFunction(duration)) {
    if (msg.length > 24) {
      Modal({
        title: '提示',
        content: msg,
        showCancel: false,
        complete: () => {
          duration()
        }
      })
    } else {
      uniToast({ msg, duration: 2000, next: duration })
    }
  } else if (msg.length > 24) {
    Modal({
      title: '提示',
      content: msg,
      showCancel: false
    })
  } else {
    uniToast({ msg, duration, next })
  }
}

// Modal 模态弹窗
export function Modal(options) {
  const config = {}

  // 参数合并兼容
  config.title = options.title || ''
  config.content = options.content || ''
  config.showCancel = isUndefined(options.showCancel) ? true : options.showCancel
  config.editable = options.editable || false
  config.placeholderText = options.placeholderText || '请输入'
  config.cancelText = options.cancelText || '取消'
  config.cancelColor = options.cancelColor || '#000000'
  config.confirmText = options.confirmText || '确定'
  config.confirmColor = options.confirmColor || '#4378FF'
  config.confirm = options.confirm || function () {}
  config.cancel = options.cancel || function () {}
  config.complete = options.complete || function () {}

  // 二次封装回调
  const confirm = config.confirm,
    cancel = config.cancel

  config.success = function (result) {
    if (result.cancel) {
      cancel && cancel()
      return
    }

    confirm && confirm(result.content)
  }

  config.fail = function (err) {
    cancel && cancel(err)
  }

  if (config.cancelText.length > 4 || config.confirmText.length > 4) {
    console.warn('cancelText和confirmText有长度限制，最多允许 4 个汉字或者 8 个数字字母。')
  }

  uni.showModal(config)
}

export function ShowInfo(title, content) {
  Modal({
    title,
    content,
    confirmText: randomSureText(),
    showCancel: false
  })
}

// Alert
export function Alert(content, callback, confirmText = '确定') {
  if (isString(callback)) {
    confirmText = callback
    callback = function () {}
  }

  Modal({
    content,
    showCancel: false,
    confirmText,
    complete: callback
  })
}

// Confirm
export function Confirm(options) {
  Modal({
    title: options.title,
    content: options.content,
    confirm: options.confirm,
    showCancel: options.showCancel === undefined ? true : options.showCancel,
    cancel: options.cancel,
    complete: options.complete,
    cancelText: options.cancelText,
    confirmText: options.confirmText
  })
}
