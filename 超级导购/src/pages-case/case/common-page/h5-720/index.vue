<template>
  <view class="h5webview">
    <web-view class="h5iframe" ref="h5iframe" :style="webViewStype" :src="h5Url" :allow="allowTxt" @message="getMessage" v-if="h5Url" />
    <view class="loading" v-else>{{ loadingText }}</view>
  </view>
</template>

<script>
import env from '@/utils/env'
import { mapActions } from 'vuex'
import { getOauth2AccessToken, queryToObject } from '@/utils/tools.js'
import { hideHeader, isExistHeader, objectToStyle, pageCollector, objectToQuery } from '@/utils/tools'
export default {
  data() {
    return {
      h5Url: '',
      loadingText: '加载中..',
      allowTxt: 'microphone *;camera *;midi;encrypted-media;',
      headIsExist: false,
      // 当前路由带过来的参数
      routeQuery: null
    }
  },
  computed: {
    headerHeight() {
      return this.headIsExist ? 44 : 0
    },
    webViewStype() {
      return objectToStyle({
        height: `calc(100vh - ${this.headerHeight}px)`
      })
    }
  },
  methods: {
    ...mapActions(['checkDomainUrlExist']),
    getMessage(event) {
      const data = event?.data?.data
      const type = data?.type
      if (type === 'navigateBack') {
        uni.navigateBack()
      }
    },
    async initStart() {
      let tempH5Url = decodeURIComponent(this.routeQuery?.page)
      // console.log('tempH5Url', tempH5Url)
      // 检测第三方域名是否已配置
      const domainUrlExist = await this.checkDomainUrlExist(tempH5Url)
      if (!domainUrlExist) {
        return
      }
      if (tempH5Url.includes('pages/public/720')) {
        const params = queryToObject(tempH5Url.split('?')[1])
        // console.log('tempH5Url params', params)
        const domainUrlExist = await this.checkDomainUrlExist(params.pageUrl)
        if (!domainUrlExist) {
          return
        }
      }

      const query = {
        t: new Date().valueOf(),
        token: getOauth2AccessToken('ACCESS_TOKEN'),
        appCode: env.appCode,
        subAppCode: env.subAppCode,
        isWebview: 'yes',
        isNeedAuth: 'no',
        isToWx: 'no',
        title: ''
      }

      if (this.routeQuery.title) {
        query.title = this.routeQuery.title
      } else {
        delete query.title
      }

      tempH5Url = `${tempH5Url}${tempH5Url.includes('?') ? '&' : '?'}${objectToQuery(query)}`

      console.log('tempH5Url', tempH5Url)

      this.h5Url = tempH5Url

      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%csrc/pages-case/case/common-page/h5-720 h5Url: ${this.h5Url}`, consoleStyle)

      setTimeout(() => {
        const h5iframe = this.$refs.h5iframe
        if (h5iframe) {
          h5iframe.allow = this.allowTxt
        }
      }, 200)
    }
  },
  onLoad(query) {
    console.log('query', this.$deepClone(query))
    // 是否设置了埋点ID，有则进行一次浏览埋点
    const opCollectId = query?.opCollectId || ''
    opCollectId && pageCollector(opCollectId, query)
    this.routeQuery = this.$deepClone(query)

    // 是否隐藏
    if (!query.showHeader) {
      hideHeader()
    }
    // 判断是否传标题过来 有就设置
    if (this.routeQuery.title) {
      uni.setNavigationBarTitle({
        title: this.routeQuery.title
      })
    }
    /* #ifdef H5 */
    this.headIsExist = isExistHeader()
    /* #endif */

    this.initStart()
  }
}
</script>

<style lang="scss" scoped>
.h5webview,
.h5iframe {
  display: flex;
  width: 100vw;
  height: 100vh;
  text-align: center;
  .loading {
    width: 100%;
    margin: 2em 0 0 0;
    padding: 1em;
    line-height: 2em;
  }
}
</style>
