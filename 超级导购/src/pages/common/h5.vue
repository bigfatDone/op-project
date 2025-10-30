<template>
  <view class="h5webview">
    <web-view class="h5iframe" ref="h5iframe" :style="webViewStype" :src="h5Url" :allow="allowTxt" @message="getMessage" v-if="isLoadEnd" />
    <view class="loading" v-else>{{ loadingText }}</view>
  </view>
</template>

<script>
import env from '@/utils/env'
import { mapActions } from 'vuex'
import { hideHeader, isExistHeader, objectToStyle, pageCollector, getQrCodeContent, isObject, getOauth2AccessToken } from '@/utils/tools'
export default {
  data() {
    return {
      tempH5Url: '',
      h5Url: '',
      // 是否需要拼接参数
      notParams: false,
      isLoadEnd: false,
      loadingText: '加载中..',
      isSetTitle: '',
      allowTxt: 'microphone *;camera *;midi;encrypted-media;',
      headIsExist: false,
      mstudyDetailId: '',
      mstudyWechatHideLeftArrow: ''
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
    isInUrl(h5Url, key, value) {
      return !value || h5Url.includes(`${key}=`) ? h5Url : `${h5Url}&${key}=${value}`
    },
    async initStart() {
      let tempH5Url = this.tempH5Url.includes('?') ? this.tempH5Url : `${this.tempH5Url}?t=${new Date().valueOf()}`
      if (!this.notParams) {
        const token = getOauth2AccessToken()
        tempH5Url = this.isInUrl(tempH5Url, 'token', token)
        tempH5Url = this.isInUrl(tempH5Url, 'appCode', env.appCode)
        tempH5Url = this.isInUrl(tempH5Url, 'subAppCode', env.subAppCode)
        tempH5Url = this.isInUrl(tempH5Url, 'opSourceCode', env.subAppCode)
        tempH5Url = this.isInUrl(tempH5Url, 'isWebview', 'yes')
        tempH5Url = this.isInUrl(tempH5Url, 'isNeedAuth', 'no')
        tempH5Url = this.isInUrl(tempH5Url, 'isToWx', 'no')
      }
      if (this.isSetTitle) {
        tempH5Url = this.isInUrl(tempH5Url, 'title', this.isSetTitle)
      }
      /* 学习中心参数赋值*/
      if (this.mstudyDetailId) {
        tempH5Url = this.isInUrl(tempH5Url, 'detailId', this.mstudyDetailId)
      }
      if (this.mstudyWechatHideLeftArrow) {
        tempH5Url = this.isInUrl(tempH5Url, 'wechatHideLeftArrow', this.mstudyWechatHideLeftArrow)
      }

      // 检测第三方域名是否已配置
      const domainUrlExist = await this.checkDomainUrlExist(tempH5Url)
      if (!domainUrlExist) {
        return
      }

      this.h5Url = tempH5Url

      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%ccommon/h5 h5Url: ${this.h5Url}`, consoleStyle)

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
  async onLoad(query) {
    // console.log(query)
    let options = this.$deepClone(query)
    if (options?.scene) {
      const sceneData = await getQrCodeContent(query.scene)
      // console.log('sceneData', sceneData)
      if (isObject(sceneData)) {
        options = { ...options, ...sceneData }
      }
    }
    // 是否设置了埋点ID，有则进行一次浏览埋点
    const opCollectId = options?.opCollectId || ''
    opCollectId && pageCollector(opCollectId, options)

    this.tempH5Url = decodeURIComponent(options?.page)
    this.notParams = options?.notParams || false
    this.isSetTitle = options?.title || ''
    this.mstudyDetailId = options.detailId
    this.mstudyWechatHideLeftArrow = options.wechatHideLeftArrow
    this.initStart()
    if (!options.showHeader) {
      hideHeader()
    }
    /* #ifdef H5 */
    this.headIsExist = isExistHeader()
    /* #endif */
    this.$forceUpdate()
  },
  onUnload() {
    uni.$emit('h5pageOnUnload')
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
