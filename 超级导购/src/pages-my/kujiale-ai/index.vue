<template>
  <view class="h5webview">
    <web-view class="h5iframe" ref="h5iframe" :style="webViewStype" :src="h5Url" :allow="allowTxt" @message="getMessage" v-if="h5Url" />
    <view class="loading" v-else>{{ loadingText }}</view>
  </view>
</template>

<script>
import { mapActions } from 'vuex'
import { hideHeader, isExistHeader, objectToStyle, pageCollector } from '@/utils/tools'

export default {
  data() {
    return {
      h5Url: '',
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
    async initStart() {
      const tempH5Url = 'https://pano292.p.kujiale.com/pub/yingke/mobile/ai-design-index'
      // 检测第三方域名是否已配置
      const domainUrlExist = await this.checkDomainUrlExist(tempH5Url)
      if (!domainUrlExist) {
        return
      }
      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c/manual/marketing-manual.vue tempH5Url: ${tempH5Url}`, consoleStyle)

      this.h5Url = tempH5Url
      setTimeout(() => {
        const h5iframe = this.$refs.h5iframe
        if (h5iframe) {
          h5iframe.allow = this.allowTxt
        }
      }, 555)
    }
  },
  onLoad(query) {
    pageCollector('sale-kujiale-ai', query)
    this.initStart(query)
    if (!query.showHeader) {
      hideHeader()
    }
    /* #ifdef H5 */
    this.headIsExist = isExistHeader()
    /* #endif */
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
