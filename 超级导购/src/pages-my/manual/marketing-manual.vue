<template>
  <view class="pages__webview">
    <web-view class="pages__webview" :style="webViewStype" :src="h5Url" @message="getMessage" v-if="!loading" />
    <!-- loading加载 -->
    <sl-loading v-model="loading" text="正在加载，请稍候" scale="0.8"></sl-loading>
  </view>
</template>

<script>
import { mapActions } from 'vuex'
import { getOauth2AccessToken, objectToQuery } from '@/utils/tools.js'
import { objectToStyle, pageCollector } from '@/utils/tools'
import env from '@/utils/env'

export default {
  data() {
    return {
      h5Url: '',
      loading: true,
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
      const config = {
        SIT: '1630019032060510210',
        UAT: '1630019032060510210',
        VER: '1630019032060510210',
        PRO: '1628957203131469826'
      }
      const token = getOauth2AccessToken()
      const _query = {
        token: token,
        'Oauth2-AccessToken': token,
        title: query?.title || '销技手册',
        catalogId: config[env.nodeEnvType],
        isHideHead: true,
        opSourceCode: env.subAppCode,
        t: new Date().valueOf()
      }
      const tempH5Url = `${env.manualUrl}/pages/articleList/index?${objectToQuery(_query)}`
      // 检测第三方域名是否已配置
      if (!(await this.checkDomainUrlExist(tempH5Url))) {
        return
      }
      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c/manual/marketing-manual.vue tempH5Url: ${tempH5Url}`, consoleStyle)

      this.h5Url = tempH5Url
      setTimeout(() => {
        this.loading = false
      }, 200)
    }
  },
  onLoad(query) {
    pageCollector('sale-tool-page-h5-xiaojishouce', query)
    this.initStart(query)
  }
}
</script>

<style lang="scss" scoped>
.pages__webview {
  display: flex;
  width: 100vw;
  height: 100vh;
  text-align: center;
}
</style>
