<template>
  <view class="h5webview">
    <web-view class="h5iframe" ref="h5iframe" :style="webViewStype" :src="h5Url" :allow="allowTxt" @message="getMessage" v-if="h5Url" />
    <view class="loading" v-else>{{ loadingText }}</view>
  </view>
</template>

<script>
import env from '@/utils/env'
import { mapActions, mapGetters } from 'vuex'
import { getOauth2AccessToken } from '@/utils/tools.js'
import { hideHeader, isExistHeader, objectToStyle, pageCollector, objectToQuery } from '@/utils/tools'
export default {
  data() {
    return {
      h5Url: '',
      loadingText: '加载中..',
      allowTxt: 'microphone *;camera *;midi;encrypted-media;',
      headIsExist: false,
      // 当前路由带过来的参数
      query: null
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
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
      let tempH5Url = `${env.aiUrl}/public/#/pages/public/blwLive?channelId=1425450`

      // 检测第三方域名是否已配置
      const domainUrlExist = await this.checkDomainUrlExist(tempH5Url)
      if (!domainUrlExist) {
        return
      }
      // console.log('this.userInfo', this.userInfo)
      // console.log('this.query', this.query)
      const query = {
        t: new Date().valueOf(),
        token: getOauth2AccessToken('ACCESS_TOKEN'),
        appCode: env.appCode,
        subAppCode: env.subAppCode,
        opSourceCode: env.subAppCode,
        isWebview: 'yes',
        isNeedAuth: 'no',
        isToWx: 'no',
        detailId: this.query.detailId,
        userId: this.userInfo.id,
        userName: `${this.userInfo.name}-${this.userInfo.account}-${this.userInfo.orgNo}`,
        title: ''
      }

      if (this.query.title) {
        query.title = this.query.title
      } else {
        delete query.title
      }

      tempH5Url = `${tempH5Url}${tempH5Url.includes('?') ? '&' : '?'}${objectToQuery(query)}`

      console.log('tempH5Url', tempH5Url)

      this.h5Url = tempH5Url

      setTimeout(() => {
        const h5iframe = this.$refs.h5iframe
        if (h5iframe) {
          h5iframe.allow = this.allowTxt
        }
      }, 200)
    }
  },
  onLoad(query) {
    // 是否设置了埋点ID，有则进行一次浏览埋点
    const opCollectId = query?.opCollectId || ''
    opCollectId && pageCollector(opCollectId, query)
    this.query = this.$deepClone(query)

    // 是否隐藏
    if (!query.showHeader) {
      hideHeader()
    }
    // 判断是否传标题过来 有就设置
    if (this.query.title) {
      uni.setNavigationBarTitle({
        title: this.query.title
      })
    }
    /* #ifdef H5 */
    this.headIsExist = isExistHeader()
    /* #endif */

    this.initStart()
  },
  onUnload() {
    this.$jumpTo({ name: 'empty-page' })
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
