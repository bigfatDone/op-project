// 埋点数据行为码 以这里的数据为准
// https://library.oppein.com/lib/12d6ee9e-dd35-4929-8823-c723f405b2b9/file/%E5%89%8D%E7%AB%AF%E8%A7%84%E8%8C%83%E5%92%8C%E4%BD%BF%E7%94%A8%E6%96%87%E6%A1%A3/sdk/%E5%9F%8B%E7%82%B9sdk%E4%BD%BF%E7%94%A8%E6%96%87%E6%A1%A3.md
import BICollector from "./BICollector";
import { asyncdDelay, pageCollector, decodeURIComponentString } from "@/utils/tools";
import { wxLogin } from '@/utils/uniapi.js'
import storage from '@/utils/storage.js'
import env from '@/utils/env'

export default {
  install: (_Vue, option) => {
    // 设置用户信息
    if (!option.EventTrackingConfig) throw new Error('缺少参数EventTrackingConfig!');
    for (let configkey in option.EventTrackingConfig) {
      if (!option.EventTrackingConfig[configkey]) throw new Error(`缺少参数EventTrackingConfig:${configkey}！`);
    }
    const bi_collector = new BICollector(option.EventTrackingConfig, option.baseUrl);
    // 挂在到全局变量
    _Vue.prototype.$bi_collector = bi_collector;

    // APP 应用跳转参数
    const initBIOption = ({ query, scene, shareTicket, referrerInfo, path }) => {
      if (query) {
        if (JSON.stringify(query) !== "{}" && query.subAppCode) {
          bi_collector.setSourceInfo(query)
          bi_collector.setActionInfo({
            sourceWxAppId: referrerInfo.appId || '',
            wxScene: scene,
            wxShareTicket: shareTicket,
            wxPath: path
          })
        } else {
          bi_collector.setSourceInfo({
            sourceAppCode: '',
            sourceSubAppCode: '',
          })
          bi_collector.setActionInfo({
            sourceWxAppId: '',
            wxScene: '',
            wxShareTicket: '',
            wxPath: ''
          })
        }
      }
    }
    // 全局APP、Page mixin操作
    _Vue.mixin({
      data() {
        return {
          filterPagesQuery: {},
          wxSessionInitStatus: false
        }
      },
      methods: {
        async getWxSession() {
          const wxSession = storage.getItem('WX_SESSION')
          if(wxSession && this.wxSessionInitStatus){
            bi_collector.setSessionInfo(wxSession)
            return
          }
          if(bi_collector?.BIOption?.openid){
            return
          }
          try {
            const wxCode = await wxLogin()
            await asyncdDelay(50)
            const { status, data } = await this.$http('common/getWxSession', {
              appid: env.appid,
              code: wxCode
            })
            if (!status) {
              return
            }
            storage.setItem('WX_SESSION', data)
            bi_collector.setSessionInfo(data)
            this.wxSessionInitStatus = true
            pageCollector('sale-tool-wx-session', data )
          } catch (error) {
            console.error('getWxSession error', error)
          }
        }
      },
      onLoad(params) {
        if (params.title) {
          wx.setNavigationBarTitle({
            title: decodeURIComponentString(params.title)
          })
        }
        // 不管是否登录 获取用户openid unionid
        this.getWxSession()
        const currentPagePath = getCurrentPages().reverse().map(item => item.route);
        const paramsData = this.$deepClone(params)
        if (paramsData && currentPagePath && currentPagePath.length) {
          if(paramsData.page){
            paramsData.page = decodeURIComponent(paramsData.page)
          }
          this.filterPagesQuery = paramsData;
        }
      },
      async onShow(params) {
        if (params) {
          // 外部打开小程序的信息初始化
          initBIOption(params)
        }
        // 检查不存在用户信息，再次试图填充一次
        if (!bi_collector.BIOption.mtdsUserId) {
          bi_collector.setUserInfo(this.$store.getters?.userInfo);
        }
        // 页面上报PV
        bi_collector.setUserInfo(this.$store.getters?.userInfo);
        const pageQueryResut = this?.filterPagesQuery || {}
        bi_collector.submit({
          actionCode: '1027',
          actionInfo: { ...pageQueryResut }
        })
      }
    })
  }
}
