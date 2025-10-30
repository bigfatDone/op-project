import {EventTrackingOption} from "./constant";
import queryString from 'query-string';
import {isMiniProgramWebView} from "../../utils/format";
import {__DEV__} from "../../utils/constant";
import {__POST} from "../../service/request";

class EventTracking {

  constructor(
    option = EventTrackingOption,

  ) {
    this.option = Object.assign(EventTrackingOption, option)
    this.anonymousCollector = '/collections/anonymous/bi/collector' // 新的bi统计
  }

  /**
   * @description 生成唯一log标识
   * */
  guid() {
    const S4 = () => {
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1)
    }
    return S4() + S4() + S4() + S4() + S4() + S4() + S4() + S4() + '-' + (new Date().valueOf())
  }

  submitBefore() {
    if (!this.option.behaviorId) {
      this.option.behaviorId = this.guid()
    }
    // platform
    if (!this.option.platform) {
      const { uniPlatform } = uni.getSystemInfoSync()
      this.option.platform = `${isMiniProgramWebView()?'mp-':''}${uniPlatform}`
    }
    // 通过Window 对象获取 page info
    if (window && window.history) {
      const { back, current } = window.history.state;
      const { origin, pathname } = window.location;
      const currentUri = current?.split('?') || []
      const backUri = back?.split('?') || []
      const baseUrl = origin + pathname + '#'
      this.option.page =  baseUrl + currentUri[0] || "";
      this.option.pagePre = baseUrl + backUri[0] || "";
      const curQuery = currentUri && currentUri[1] && queryString.parse(currentUri[1])
      this.option.actionInfo = Object.assign(this.option.actionInfo, curQuery)
    } else if (getCurrentPages && typeof getCurrentPages == "function") {
      const pages = getCurrentPages().map(_ => {
        return {
          fullPath: _.$page.fullPath,
          openType: _.$page.openType,
          query: _.$page.options,
          route: _.$page.route,
          titleText: _.$page.meta?.navigationBar?.titleText,
        }
      })
      const currentUri = pages[pages.length-1];
      const backUri = pages[pages.length-2] || null;
      this.option.page =  currentUri?.route || "";
      this.option.pagePre = backUri?.route || "";
      const curQuery = currentUri?.query || {}
      this.option.actionInfo = Object.assign(this.option.actionInfo, curQuery)
    }
  }

  async submit(option) {
    option = Object.assign(this.option, option)
    // 提交件填充页面相关信息
    this.submitBefore()
    // 分享
    if (option.actionCode === 1025) {
      option.businessCode = '100005'
    }
    // 浏览
    if (option.actionCode === 1027) {
      option.businessCode = '100002'
    }
    __DEV__ && console.log('SUBMIT', JSON.stringify(option, null, 8))
    return __POST(this.anonymousCollector, option)
  }
}

export default EventTracking;
