/**
 * url中的当同时存在hash和search时，对调它们的位置
 * @param url
 */
export function h5SwapURLHashAndSearch(url: string) {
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
