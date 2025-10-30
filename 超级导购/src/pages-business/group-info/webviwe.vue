<template>
  <view class="h5-webview">
    <web-view
      class="h5-iframe"
      ref="h5iframe"
      :style="webViewStype"
      :src="h5Url"
      :allow="allowTxt"
      @message="getMessage"
      v-if="isLoadEnd"
    />
    <view class="loading" v-else>{{ loadingText }}</view>
  </view>
</template>

<script>
import { mapActions } from 'vuex'
import { getOauth2AccessToken, objectToQuery, deepClone } from '@/utils/tools.js'
import { hideHeader, isExistHeader, objectToStyle, pageCollector } from '@/utils/tools'
export default {
  data() {
    return {
      h5Url: '',
      isLoadEnd: false,
      loadingText: '加载中..',
      isSetTitle: '',
      allowTxt: 'microphone *;camera *;midi;encrypted-media;',
      headIsExist: false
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
    },
    domainInfo() {
      return this.$store.getters.domainInfo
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
    async initStart(query) {
      let _query = deepClone(query)
      if (_query?.title) {
        uni.setNavigationBarTitle({
          title: _query.title
        })
      }
      const token = getOauth2AccessToken()
      let tempH5Url = decodeURIComponent(_query?.page)
      delete _query.page
      _query = {
        ..._query,
        token: token,
        'Oauth2-AccessToken': token,
        fromApplication: 'sale-tool',
        t: new Date().valueOf()
      }
      tempH5Url += tempH5Url.includes('?') ? '&' : '?' + objectToQuery(_query)

      // 检测第三方域名是否已配置
      const domainUrlExist = await this.checkDomainUrlExist(tempH5Url)
      if (!domainUrlExist) {
        return
      }
      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c/manual/product-manual.vue tempH5Url: ${tempH5Url}`, consoleStyle)

      this.h5Url = tempH5Url
      this.isLoadEnd = true
      this.$forceUpdate()
      this.$nextTick(() => {
        setTimeout(() => {
          const h5iframe = this.$refs.h5iframe
          if (h5iframe) {
            h5iframe.allow = this.allowTxt
          }
        }, 555)
      })
    }
  },
  onLoad(query) {
    // 是否设置了埋点ID，有则进行一次浏览埋点
    const opCollectId = query?.opCollectId || ''
    opCollectId && pageCollector(opCollectId, query)
    this.initStart(query)
    if (!query.showHeader) {
      hideHeader()
    }
    /* #ifdef H5 */
    this.headIsExist = isExistHeader()
    /* #endif */
    this.$forceUpdate()
  }
}
</script>

<style lang="scss" scoped>
.h5-webview,
.h5-iframe {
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
