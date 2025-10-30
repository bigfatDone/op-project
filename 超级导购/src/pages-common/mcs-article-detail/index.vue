<template>
  <view class="safe-padding-bottom detail-content" :style="styleConfig">
    <sl-navbar :title="articleInfo.name" :searchType="globalSearchType"></sl-navbar>
    <!-- ===== 模板解析区域 ===== -->
    <view v-if="articleInfo">
      <McsCommonLongImage
        v-if="contentTemplateType === 'tpl_common_long_image'"
        :detail="articleInfo"
        :content="detailContent"
        :mpCodeUrl="mpCodeUrl"
        @getImageVideoList="getImageVideoList"
      ></McsCommonLongImage>
      <McsCommonModule
        v-else-if="contentTemplateType === 'tpl_common_module'"
        :detail="articleInfo"
        :content="detailContent"
        :mpCodeUrl="mpCodeUrl"
        @getImageVideoList="getImageVideoList"
      ></McsCommonModule>
      <view v-if="contentTemplateType === 'tpl_common_text'" class="tpl_common_text">
        <rich-text :nodes="detailContent.richtextContent"></rich-text>
      </view>
    </view>
    <u-empty
      v-if="!loading && (!articleInfo || !existsTemplate)"
      mode="list"
      text="暂无数据"
      icon="https://mtdsosscdn.oppein.com/empty/list.png"
    ></u-empty>
    <!-- ===== 模板解析区域 ===== -->

    <!-- 素材文章猜你喜欢 -->
    <MaterialMore
      v-if="params.categoryId"
      :categoryId="params.categoryId"
      :articleId="articleInfo.id"
      :title="articleExist ? '猜你喜欢' : '内容已下架，猜你喜欢'"
    ></MaterialMore>

    <!-- 底部分享区占位 -->
    <view v-if="articleInfo.id && articleExist" class="safe-padding-bottom" style="height: 100rpx"></view>
    <!-- 底部分享区 -->
    <ShareFooter
      :biType="options.biType"
      v-if="articleInfo.id && articleExist"
      :categoryId="params.categoryId"
      :detail="articleInfo"
      :businessId="articleInfo.id"
      :businessName="articleInfo.name"
      :businessType="businessType"
      v-model="behaviorStatus"
      :shareData="shareData"
      @download="toDownload"
      @share="onShare"
      @change="onChange"
      :timelineIsShow="true"
      :list="shareFooterList"
    ></ShareFooter>
    <!-- 右侧icon -->
    <FloatIcons :showTopBtn="showTopBtn" @scrollToTop="scrollToTop" fromPage="wenzhang" @showMask="setStyle" />
  </view>
</template>
<script>
import { handlePath, getQrCodeCreate, getFileviewPath, btnCollector, isJSON, isString } from '@/utils/tools'
import { mapGetters } from 'vuex'
import { ACCESS_TOKEN } from '@/utils/_var'
import { Confirm } from '@/utils/dialog'
import { toLoginPage } from '@/utils/uniapi'

// mcs 通用模板 纯长图展示
import McsCommonLongImage from '@/root-components/mcs-common-long-image'
// mcs 通用模板 按模块展示
import McsCommonModule from '@/root-components/mcs-common-module'

import ShareFooter from '@/root-components/share-footer'
import MaterialMore from '@/root-components/material-more'
import FloatIcons from '@/root-components/float-icons'

export default {
  components: { McsCommonLongImage, McsCommonModule, ShareFooter, MaterialMore, FloatIcons },
  data() {
    return {
      options: null,
      params: {
        articleId: '',
        categoryId: ''
      },
      // 全局搜索类型
      globalSearchType: '',
      // 是否正在加载数据
      loading: true,
      // 素材详情
      articleInfo: {},
      // 素材文章是否存在
      articleExist: true,
      // 文章详情下所有的图片、视频
      imageVideoList: [],
      // 底部操作栏
      shareFooterList: ['PRAISE', 'COLLECT'],
      // 用户行为状态
      behaviorStatus: {
        // 点赞
        PRAISE: false,
        // 收藏
        COLLECT: false
      },
      showTopBtn: false,
      scrollHeight: 0,
      styleConfig: '',
      sourceData: {}
    }
  },
  computed: {
    ...mapGetters(['systemInfo', 'userInfo']),
    // 放在素材接口中的案例格式的数据
    detailContent() {
      return this.articleInfo?.detailContent || {}
    },
    // 模板类型
    contentTemplateType() {
      return (this.detailContent?.contentTemplateType || '').toLowerCase()
    },
    isOuboli() {
      return this.options?.marketClassify === 'ouboli'
    },
    businessType() {
      return this.articleInfo?.businessType
    },
    shareData() {
      return {
        ...this.params,
        title: this.articleInfo?.name || '证书手册详情',
        image: this.handlePath(this.articleInfo?.url),
        shareType: this.businessType
      }
    },
    // 是否存在解析模板
    existsTemplate() {
      return ['tpl_common_module', 'tpl_common_long_image', 'tpl_common_text'].includes(this.contentTemplateType)
    }
  },
  methods: {
    handlePath(path = '', process) {
      if (!path) {
        return ''
      }
      return handlePath(path, process, true)
    },
    async getArticleInfo() {
      if (!this.$storage.getItem(ACCESS_TOKEN)) {
        Confirm({
          content: '用户未登录，当前功能包含公司内部资料及核心功能仅限于欧派集团及经销商员工使用, 是否去登录？',
          confirmText: '前往登录',
          cancelText: '暂不登录',
          confirm: async () => {
            try {
              toLoginPage(true)
            } catch (error) {
              console.error('handleToDetail', error)
            }
          }
        })
        return
      }
      this.loading = true
      const { status, data } = await this.$http('material/materialArticleDetail', this.params)
      this.loading = false

      if (!status) {
        return false
      }

      // 判断string是否富文本
      const isRichText = isString(data?.content) && data?.content?.includes('<') && data?.content?.includes('>')
      if (isRichText && !isJSON(data?.content)) {
        data.content = {
          richtextContent: data.content,
          contentTemplateType: 'tpl_common_module'
        }
      }

      data.detailContent = isJSON(data?.content) ? JSON.parse(data?.content) : data?.content || {}

      // pdf跳转到预览页面
      if (data?.detailContent?.contentTemplateType === 'tpl_common_pdf') {
        const pageUrl = data?.detailContent?.fileList?.[0]?.ossKey || ''
        const previewUrl = getFileviewPath({ url: pageUrl })
        if (previewUrl) {
          this.$jumpTo({
            name: 'h5',
            type: 'redirectTo',
            params: {
              page: encodeURIComponent(previewUrl)
            }
          })
          return
        }
      }

      this.articleInfo = data || null
      this.articleExist = !!data?.exist
      // 设置标题
      if (this.articleInfo?.name) {
        uni.setNavigationBarTitle({
          title: this.articleInfo?.name
        })
      }
      // 底部操作栏是否已点赞、已收藏
      this.behaviorStatus.COLLECT = !!this.articleInfo.hasCollected
      this.behaviorStatus.PRAISE = !!this.articleInfo.hasPraised
    },
    // 子组件传递的附件list ['src', 'src']
    getImageVideoList(data) {
      this.imageVideoList = data
    },
    // 处理所有图片、视频
    handleAllImageVideo() {
      this.$storage.setItem('downloadIV', [...new Set(this.imageVideoList)])
      this.$storage.setItem('downloadIVMpCodeUrl', this.mpCodeUrl)
      const _options = this.$deepClone(this.options) || {}
      _options.shareData = this.shareData
      this.$storage.setItem('downloadIVMpOptions', _options)
    },
    // 初始化小程序二维码
    async initMpCodeUrl() {
      if (!this.shareData) {
        return
      }
      const qrcodeRes = await getQrCodeCreate(this.shareData)
      if (qrcodeRes.qrcodeUrl) {
        this.mpCodeUrl = qrcodeRes.qrcodeUrl
      }
    },
    // 去下载页
    toDownload() {
      this.handleAllImageVideo()
      this.$jumpTo({
        name: 'download-image-video',
        params: {
          biType: this.options.biType,
          businessType: this.options?.businessType,
          marketClassify: this.options?.marketClassify
        }
      })
    },
    // 底部菜单分享回调
    onShare() {
      this.handleAllImageVideo()
    },
    //遮罩层打开样式修改
    setStyle(e) {
      if (e) {
        this.styleConfig = `height: 100vh;overflow: hidden;padding-bottom: 0;`
      } else {
        this.styleConfig = ''
      }
    },
    // 置顶
    scrollToTop() {
      const that = this
      uni.pageScrollTo({
        scrollTop: 0,
        duration: 300,
        complete() {
          that.showTopBtn = false
        }
      })
    },
    onChange({ type, value }) {
      if (type === 'COLLECT' || type === 'PRAISE') {
        if (value) {
          this.articleInfo[type === 'COLLECT' ? 'collectNum' : 'praiseNum'] += 1
        } else {
          this.articleInfo[type === 'COLLECT' ? 'collectNum' : 'praiseNum'] -= 1
        }
        uni.$emit('changeFooter', this.articleInfo)
      }
    }
  },
  // 监听页面滚动
  onPageScroll(e) {
    const that = this
    if (!this.scrollHeight) {
      const doms = uni.createSelectorQuery().selectAll('.detail-content')
      doms
        .fields(
          {
            rect: true,
            size: true
          },
          function (res) {
            that.scrollHeight = res.length ? res[0]?.height : 0
          }
        )
        .exec()
    }
    if (this.scrollHeight && parseInt(this.scrollHeight / 2 - this.systemInfo.windowHeight) < parseInt(e.scrollTop)) {
      this.showTopBtn = true
    }
  },
  async onLoad(query) {
    /**
     * 全局搜索类型，用于导航栏跳转到全局搜索的定位处理
     * "配套产品": "PRODUCT",
     * "云逛总部": "CLOUD_STROLL",
     * "精品案例": "DESIGN_CASE",
     * "本地案例": "LOCAL_CASE",
     * "总部展厅": "TEMPLATE_CASE",
     * "装修话题": "MATERIAL",
     * "品牌介绍": "BRAND_CULTURE",
     * "证书相关": "CERTIFICATE_MANUAL",
     * "视频专区": "CMS_VIDEO_RECOMMEND",
     * "量尺素材": "MEASURE_GAUGE",
     * "淘汰产品": "COMMODITY_OBSOLETE_PRODUCT"
     */
    const globalSearchTypes = {
      brand_introduction: 'BRAND_CULTURE',
      certificate_related: 'CERTIFICATE_MANUAL',
      sg_decoration_topic: 'MATERIAL'
    }
    this.globalSearchType = globalSearchTypes?.[query?.businessType] || 'CASE'
    this.options = query
    this.sourceData = wx.getEnterOptionsSync()
    this.params = {
      articleId: query.articleId,
      categoryId: query.categoryId
    }

    this.$showLoading('正在加载...')
    await this.getArticleInfo()
    // 详情业务类型，用于埋点统计
    const collectType = this.articleInfo?.businessType || query?.businessType || query?.biType
    if (collectType) {
      btnCollector(`mcs-article-detail_[${collectType}]`)
    }
    this.initMpCodeUrl()
    this.$hideLoading()
  },
  onUnload() {
    if (this.$storage.getItem(ACCESS_TOKEN)) {
      if ([1107, 1014].includes(this.sourceData.scene)) {
        this.$jumpTo({
          name: 'brand-strength',
          type: 'redirectTo'
        })
      }
    }
  }
}
</script>
<style>
page {
  background-color: #f5f5f5;
}
</style>
<style lang="scss" scoped></style>
