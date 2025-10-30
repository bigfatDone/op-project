/**
 * 保证plus注册成功后才运行plus方法
 * @param callBack
 * @returns
 */
export function uniAppH5plusReady(callBack: () => void) {
  if (window.plus) {
    callBack()
  } else {
    document.addEventListener('plusready', callBack, false)
  }
}
