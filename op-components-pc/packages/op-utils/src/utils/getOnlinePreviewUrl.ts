/**
 * 当前文件路径是否可预览
 */
export const fileCanOnlinePreview = (path: string) => {
  const word = ['doc', 'docx', 'pdf', 'xls', 'xlsx', 'ppt', 'pptx']
  const text = ['txt', 'java', 'php', 'py', 'md', 'js', 'css', 'xml', 'json']
  const zip = ['zip', 'rar', 'jar', 'tar', 'gzip']
  const image = ['jpg', 'jpeg', 'png', 'gif']
  const media = ['mp3', 'mp4', 'flv']
  const canView = [...word, ...text, ...zip, ...image, ...media]
  return canView.some((c) => {
    return path.endsWith(`.${c}`)
  })
}
/**
 * 生成文件预览平台url
 * @param path
 * @returns
 */
export const getOnlinePreviewUrl = (path: string): string => {
  return `https://fileview.oppein.com/onlinePreview?url=${encodeURIComponent(window.btoa(path))}`
}
