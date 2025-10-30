import { h5SwapURLHashAndSearch } from '@src/utils/swapURLHashAndSearch'

/**
 * 仿原生URL对象，为hash模式的url创建实例，便于直接操作url字符串
 */
export class WebVueHashURL extends URL {
  constructor(url: string) {
    const standardUrl = h5SwapURLHashAndSearch(url)
    super(standardUrl)
  }
  toString() {
    const standardUrl = super.toString()
    return h5SwapURLHashAndSearch(standardUrl)
  }
}
