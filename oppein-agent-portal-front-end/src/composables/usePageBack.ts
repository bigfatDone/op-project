import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

enum BACK_TYPE {
  NONE = '0', // 默认返回上一页
  CLOSE = '1', // 关闭当前页面，如果在plus环境下则是关闭webview
  MINI_NAVIGATEOR = '2', // TODO: 小程序路由跳转，支持webview返回
}

/**
 *  关闭app内的webview
 */
function closePlusWebview() {
  const ws = window.plus.webview.currentWebview()
  if (ws.parent()) {
    ws.parent().close()
  } else {
    ws.close()
  }
}

export function usePageBack() {
  const route = useRoute()
  const router = useRouter()
  function backtype(): BACK_TYPE {
    let type = BACK_TYPE.NONE
    if (route.query?.backtype) {
      type = route.query.backtype.toString() as BACK_TYPE
    }
    return type
  }

  // 目前只有app端需要返回按钮，app端是用backtype=1这个参数
  const showBack = computed(() => {
    return backtype() !== BACK_TYPE.NONE
  })

  function pageBack() {
    if (backtype() === BACK_TYPE.NONE) {
      router.back()
    } else if (backtype() === BACK_TYPE.CLOSE) {
      if (window.plus) {
        closePlusWebview()
      } else {
        router.back()
      }
    }
  }
  return {
    showBack,
    pageBack,
  }
}
