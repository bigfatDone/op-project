import { uniAppGetPlatform } from './uniAppGetPlatform'
import { uniAppH5plusReady } from './uniAppH5plusReady'

export const defaultBackbuttonEvent = () => {
  const pageList = getCurrentPages()
  if (pageList.length === 1) {
    plus.webview.currentWebview().parent().close()
  } else {
    uni.navigateBack({ delta: 1 })
  }
}
let backbuttonEvents = [defaultBackbuttonEvent]

/**
 * 修改当前页面物理返回按钮的方法
 * 向事件列表添加新事件，当物理返回触发时执行事件列表中的最后一项
 * @param callBack
 */
export const replaceCurrentPageDefaultBackbuttonEvent = (callBack: () => void) => {
  backbuttonEvents.push(callBack)
}
/**
 * 删除对应的物理返回事件
 * 当物理返回触发时执行事件列表中的最后一项
 */
export const delBackbuttonEvent = (callBack: () => void) => {
  backbuttonEvents = backbuttonEvents.filter((b) => b !== callBack)
}

/**
 * app中点击物理返回按键时，执行事件列表中的最后一项，事件列表第一项为默认返回
 */
export function uniAppPhysicalBackButton() {
  const platform = uniAppGetPlatform()
  if (platform === 'web-app-vue') {
    uniAppH5plusReady(() => {
      plus.key.addEventListener('backbutton', () => {
        if (!backbuttonEvents.length) throw new Error('没有物理返回事件')
        const event = backbuttonEvents[backbuttonEvents.length - 1]
        event()
      })
    })
  }
}
