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
import { getOauth2AccessToken, objectToQuery, deepClone, waitForUserInfo } from '@/utils/tools.js'
import { hideHeader, isExistHeader, objectToStyle, pageCollector, getQrCodeContent, isObject } from '@/utils/tools'
import env from '@/utils/env'
import { mapGetters } from 'vuex'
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
    ...mapGetters(['userInfo']),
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
      // 用「客户手机号+  商场组织编码 +品类」入参查询  orgNo customerMobile categoryList
      let _query = deepClone(query)
      if (_query?.title) {
        uni.setNavigationBarTitle({
          title: _query.title
        })
      }
      const token = getOauth2AccessToken()
      const tempH5UrlMap = {
        PRO: 'https://massp.oppein.com',
        VER: 'https://masspver.oppein.com',
        UAT: 'https://masspuat.oppein.com'
      }
      let tempH5Url = tempH5UrlMap[env.nodeEnvType] + '/constructionPunch/shopInstall/list'
      _query = {
        ..._query,
        token: token,
        'Oauth2-AccessToken': token,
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
    },
    // 获取任务详情
    async getTaskDetail() {
      const { status, data, message } = await this.$http('todoTask/instanceTaskDetail', {
        taskId: this.taskId
      })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.taskDetail = data
      return data
    },
    async checkUserPermission(query) {
      await waitForUserInfo()
      this.taskId = query?.taskId
      await this.getTaskDetail()
      const assigneeIdList = this.taskDetail?.assigneeList.map((x) => x.assigneeId)
      let message = ''
      let isPermission = true
      /* 商场内人员：责任人可查看办理，其他人只能查看 */
      // if (this.userInfo?.orgId !== this.taskDetail?.orgId) {
      //   message = '非商场人员，暂无查看权限'
      //   isPermission = false
      // }
      if (!assigneeIdList.includes(this.userInfo?.id) && query.operateType !== 'detail') {
        message = '您不是该任务的责任人或参与人，暂无操作权限'
        isPermission = false
      }
      if (!isPermission) {
        this.$Toast(message)
      }
      return isPermission
    }
  },
  async onLoad(query) {
    // 是否设置了埋点ID，有则进行一次浏览埋点
    const opCollectId = query?.opCollectId || ''
    opCollectId && pageCollector(opCollectId, query)
    let options = this.$deepClone(query)
    if (options?.scene) {
      const sceneData = await getQrCodeContent(query.scene)
      if (isObject(sceneData)) {
        options = { ...options, ...sceneData }
      }
    }
    // 演示先放开权限限制
    // const isPermission = await this.checkUserPermission(options)
    // if (!isPermission) {
    //   // 强制跳转首页
    //   setTimeout(() => {
    //     this.$jumpTo({ name: 'home', type: 'reLaunch' })
    //   }, 3000)
    //   return
    // }
    this.initStart(options)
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
