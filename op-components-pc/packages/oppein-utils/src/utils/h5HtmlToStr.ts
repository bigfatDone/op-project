/**
 * 提取html字符串中的文本
 * @param html
 * @returns
 */
export function h5HtmlToStr(html: string): string {
  const div = document.createElement('div')
  div.innerHTML = html
  return div.textContent || ''
}
