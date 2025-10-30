/**
 * url中的当同时存在hash和search时，对调它们的位置
 * @param url
 */
function swapURLHashAndSearch(url: string) {
  const hashIndex = url.indexOf('#')
  const searchIndex = url.indexOf('?')
  if (hashIndex > -1 && searchIndex > -1) {
    if (hashIndex > searchIndex) {
      return url.slice(0, searchIndex) + url.slice(hashIndex, url.length) + url.slice(searchIndex, hashIndex)
    } else {
      return url.slice(0, hashIndex) + url.slice(searchIndex, url.length) + url.slice(hashIndex, searchIndex)
    }
  }
  return url
}
/**
 * 仿原生URL对象，为hash模式的url创建实例，便于直接操作url字符串
 */
export class VueHashUrl extends URL {
  constructor(url: string) {
    const standardUrl = swapURLHashAndSearch(url)
    super(standardUrl)
  }
  toString() {
    const standardUrl = super.toString()
    return swapURLHashAndSearch(standardUrl)
  }
}
