<template>
  <view class="h5webview">
    <web-view class="h5iframe" ref="h5iframe" :style="webViewStyle" :src="h5Url" :allow="allowTxt" @message="getMessage" v-if="isLoadEnd" />
    <view class="loading" v-else>{{ loadingText }}</view>
  </view>
</template>

<script>
import env from '@/utils/env'
import { mapActions } from 'vuex'
import { hideHeader, isExistHeader, objectToStyle, getQrCodeContent, isObject } from '@/utils/tools'
export default {
  data() {
    return {
      tempH5Url: '',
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
    webViewStyle() {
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
    isInUrl(h5Url, key, value) {
      return !value || h5Url.includes(`${key}=`) ? h5Url : `${h5Url}${h5Url.includes('?') ? '&' : '?'}${key}=${value}`
    },
    async initStart() {
      let tempH5Url = this.tempH5Url.includes('?') ? this.tempH5Url : `${this.tempH5Url}?t=${new Date().valueOf()}`
      if (this.isSetTitle) {
        tempH5Url = this.isInUrl(tempH5Url, 'title', this.isSetTitle)
      }

      // 检测第三方域名是否已配置
      const domainUrlExist = await this.checkDomainUrlExist(tempH5Url)
      if (!domainUrlExist) {
        return
      }

      this.h5Url = tempH5Url

      this.isLoadEnd = true
      this.$nextTick(() => {
        setTimeout(() => {
          const h5iframe = this.$refs.h5iframe
          if (h5iframe) {
            h5iframe.allow = this.allowTxt
          }
        }, 300)
      })
    }
  },
  async onLoad(query) {
    let options = this.$deepClone(query)
    if (options?.scene) {
      const sceneData = await getQrCodeContent(query.scene)
      if (isObject(sceneData)) {
        options = { ...options, ...sceneData }
      }
    }

    this.tempH5Url = decodeURIComponent(options?.page)
    this.isSetTitle = options?.title || ''
    this.initStart()
    if (!options.showHeader) {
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
