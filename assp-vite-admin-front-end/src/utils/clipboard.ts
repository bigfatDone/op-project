import { gp } from '/@vab/plugins/vab'

const clipboardSuccess = (text: any, message: string) => {
  if (message) {
    gp.$baseMessage(`${message}`, 'success', 'hey')
  } else {
    gp.$baseMessage(`拷贝${text}成功`, 'success', 'hey')
  }
}

const clipboardError = (text: any) => {
  gp.$baseMessage(`拷贝${text}失败`, 'error', 'hey')
}

/**
 * @description 复制数据
 * @param text
 */
export default function handleClipboard(text: string, message: string) {
  const { isSupported, copy } = useClipboard()
  if (!isSupported) usePermission('clipboard-write')

  copy(text)
    .then(() => {
      clipboardSuccess(text, message)
    })
    .catch(() => {
      clipboardError(text)
    })
}
