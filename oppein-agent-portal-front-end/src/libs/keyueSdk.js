// 创建悬浮图标
const URL = 'http://abc.oppein.com:8080/intelligent/#/keyue'
let isIframeShow = false
let isOpenIframe = false
function createFloatingIcon() {
  const icon = document.createElement('div')
  icon.style.position = 'fixed'
  icon.style.bottom = '20px'
  icon.style.right = '20px'
  icon.id = 'keyue-icon'
  icon.style.width = '50px'
  icon.style.zIndex = '9998'
  icon.style.height = '50px'
  icon.style.backgroundColor = '#007bff'
  icon.style.borderRadius = '50%'
  icon.style.cursor = 'pointer'
  icon.style.display = 'flex'
  icon.style.alignItems = 'center'
  icon.style.justifyContent = 'center'
  icon.style.color = 'white'
  icon.style.fontSize = '24px'
  icon.innerText = '?'
  document.body.appendChild(icon)

  icon.addEventListener('click', function () {
    if (isOpenIframe) {
      if (isIframeShow) {
        shrinkIframeWindow()
      } else {
        showIframeWindow()
      }
    } else {
      openIframeWindow()
      isOpenIframe = true
    }
  })
}

// 收缩iframe窗口
function shrinkIframeWindow() {
  if (!isIframeShow) {
    return
  }
  const iframe = document.getElementById('keyue-iframe')
  // iframe隐藏
  isIframeShow = false
  // 收缩的时候加上动画
  iframe.style.display = 'none'

  // icon文本改成 -
  document.getElementById('keyue-icon').innerText = '-'
  // 通过postMessage发送shrink事件
}
function showIframeWindow() {
  if (isIframeShow) {
    return
  }
  const iframe = document.getElementById('keyue-iframe')
  // iframe显示
  isIframeShow = true
  iframe.style.display = 'block'
  // icon文本改成 ?
  document.getElementById('keyue-icon').innerText = '?'
  // 通过postMessage发送show事件
}
// 打开iframe窗口
function openIframeWindow() {
  isIframeShow = !isIframeShow
  // 如果id为keyue-iframe的iframe已经存在，则不再创建
  if (document.getElementById('keyue-iframe')) {
    return
  }
  const iframe = document.createElement('iframe')
  // iframe创建ID，方便后续操作
  iframe.id = 'keyue-iframe'
  iframe.style.position = 'fixed'
  iframe.style.bottom = '100px'
  iframe.style.zIndex = '9999'
  iframe.style.right = '20px'
  iframe.style.width = '400px'
  iframe.style.height = '600px'
  iframe.style.border = '1px solid #ccc'
  iframe.style.overflow = 'auto'
  iframe.src = URL // 替换为实际的URL
  document.body.appendChild(iframe)
  // 通过postMessage接受iframe的关闭事件
  window.addEventListener('message', function (e) {
    if (e.data === 'close') {
      document.body.removeChild(iframe)
      isOpenIframe = false
    }
  })
  // 通过postMessage接受iframe的shrink事件, iframe隐藏
  window.addEventListener('message', function (e) {
    if (e.data === 'shrink') {
      shrinkIframeWindow()
    }
  })
}

// 初始化SDK
function initSdk() {
  // 如果当前页面是URL页面，则不创建悬浮图标
  if (window.location.href.includes(URL)) {
    return
  }
  createFloatingIcon()
}

// 页面加载完成后初始化SDK
window.onload = initSdk
