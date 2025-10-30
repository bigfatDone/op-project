<template>
  <view class="pages__product-detail">
    <sl-navbar :title="articleInfo.name" searchType="PRODUCT"></sl-navbar>
    <scroll-view id="scrollView" :style="{ height: scrollHeight }" scroll-y @scroll="pageScroll" :scroll-top="scrollTop" v-if="articleInfo">
      <div v-if="!articleExist" style="height: 12vh"></div>
      <!-- ===== 模板解析区域 ===== -->
      <view class="op-relative" v-if="articleInfo">
        <view class="ai-icon op-flex-xy-center" @click.stop="onAiDrawingProduct" v-if="articleInfo.isAiEdit">
          <sl-icon :name="aiIcon" color="#fff" size="12"></sl-icon>
        </view>
        <McsProductModule
          v-if="contentTemplateType === 'tpl_product_module'"
          :isPro="isPro"
          :detail="articleInfo"
          :content="detailContent"
          :mpCodeUrl="mpCodeUrl"
          :isOuBoNi="isOuBoNi"
          :showPrice="showPrice"
          :articleCatalogPath="articleCatalogPath"
          @getImageVideoList="getImageVideoList"
        ></McsProductModule>
        <McsCommonLongImage
          v-else-if="contentTemplateType === 'tpl_common_long_image'"
          :isPro="isPro"
          :detail="articleInfo"
          :content="detailContent"
          :mpCodeUrl="mpCodeUrl"
          :isOuBoNi="isOuBoNi"
          :showPrice="showPrice"
          :articleCatalogPath="articleCatalogPath"
          @getImageVideoList="getImageVideoList"
        ></McsCommonLongImage>
        <McsProductImageParam
          v-else-if="contentTemplateType === 'tpl_product_image_param'"
          :isPro="isPro"
          :detail="articleInfo"
          :content="detailContent"
          :mpCodeUrl="mpCodeUrl"
          :isOuBoNi="isOuBoNi"
          :showPrice="showPrice"
          :specificationList="specificationList"
          :articleCatalogPath="articleCatalogPath"
          @getImageVideoList="getImageVideoList"
        ></McsProductImageParam>
      </view>
      <u-empty
        v-if="!articleInfo || !existsTemplate"
        mode="list"
        text="暂无产品详情数据"
        icon="https://mtdsosscdn.oppein.com/empty/list.png"
      ></u-empty>
      <!-- ===== 模板解析区域 ===== -->

      <!-- 素材文章猜你喜欢 -->
      <MaterialMore
        v-if="params.categoryId"
        :businessType="options.businessType"
        :categoryId="params.categoryId"
        :articleId="params.articleId"
        :title="articleExist ? '猜你喜欢' : '内容已下架，猜你喜欢'"
      ></MaterialMore>

      <!-- 底部分享区占位 -->
      <view class="safe-padding-bottom" style="height: 100rpx"></view>
    </scroll-view>

    <!-- 底部分享区 -->
    <ShareFooter
      :biType="options.biType"
      v-if="articleInfo && articleExist"
      :categoryId="params.categoryId"
      :businessId="articleInfo.id"
      :businessName="articleInfo.name"
      :businessType="articleInfo.businessType"
      v-model="behaviorStatus"
      :shareData="shareData"
      :list="shareFooterList"
      @download="toDownload"
      @share="onShare"
      @change="onChange"
      :detail="articleInfo"
      :timelineIsShow="true"
    ></ShareFooter>
    <FloatIcons
      :showFastPrice="false"
      :biType="options.biType"
      :addFavoriteParams="shareData"
      :designParams="{ caseId, aiDesignId }"
      :showTopBtn="showTopBtn"
      fromPage="chanpin"
      @yanshi="handleYanshi"
      @scrollToTop="scrollToTop"
      @showMask="setStyle"
    />
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { Toast } from '@/utils/dialog'
import { handlePath, getQrCodeCreate, getFileviewPath } from '@/utils/tools'

// mcs 产品模板 按模块展示
import McsProductModule from '@/root-components/mcs-product-module'
// mcs 产品模板 纯长图展示
import McsCommonLongImage from '@/root-components/mcs-common-long-image'
// cms 产品模板 产商品中心数据
import McsProductImageParam from '@/root-components/mcs-product-image-param'

import ShareFooter from '@/root-components/share-footer'
import MaterialMore from '@/root-components/material-more'
import FloatIcons from '@/root-components/float-icons'

const aiIcon = handlePath(`/MTDS/sale-tool-frontend/images/case/icon/ai.png`)

export default {
  components: { McsProductModule, McsCommonLongImage, McsProductImageParam, ShareFooter, MaterialMore, FloatIcons },
  data() {
    return {
      aiIcon,
      showTopBtn: false, //是否显示返回顶部按钮，默认不显示
      scrollTop: 0,
      options: null,
      scrollHeight: '100vh',
      catalogPath: '',
      params: {
        articleId: '',
        categoryId: ''
      },
      showPrice: false,
      // 素材详情
      articleInfo: null,
      // 素材是否存在
      articleExist: false,
      // 文章详情下所有的图片、视频
      imageVideoList: [],
      // 会员中心 or 欧铂丽二维码 用于添加到图片的水印
      mpCodeUrl: '',
      // 用户行为状态
      behaviorStatus: {
        // 喜欢
        'CUSTOMER-FAVORITE': false,
        // 收藏
        COLLECT: false
      },
      shareFooterList: ['COLLECT', 'CUSTOMER-FAVORITE'],
      specificationList: [],
      // 目录
      rawId: '',
      articleCatalogPath: null
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    isPro() {
      if (['mtds_cms_old', 'mtds_design_case', 'mtds_commodity'].includes(this.articleInfo?.raw?.createFlag)) {
        return true
      }
      // 2023-10-12之前数据同步生产的
      if (this.articleInfo?.createDt > 1697040000000) {
        return false
      }
      return true
    },
    // 放在素材接口中的案例格式的数据
    detailContent() {
      return this.articleInfo?.detailContent || {}
    },
    // 模板类型
    contentTemplateType() {
      return (this.detailContent?.contentTemplateType || '').toLowerCase()
    },
    isOuboli() {
      return ['ouboli', 'oboli'].includes(this.options?.marketClassify)
    },
    isOuBoNi() {
      return ['ouboni', 'oboni'].includes(this.options?.marketClassify)
    },
    // 分享带的参数
    shareData() {
      return {
        ...this.params,
        title: this.articleInfo?.name,
        image: this.handlePath(this.articleInfo?.url),
        isOboli: this.isOuboli ? 'yes' : '',
        isOboni: this.isOuBoNi ? 'yes' : '',
        // shareType: this.articleInfo?.businessType,
        // businessType: this.articleInfo?.businessType,
        shareType: 'product',
        businessType: 'product',
        catalogPath: this.catalogPath
      }
    },
    // 是否存在解析模板
    existsTemplate() {
      return ['tpl_product_module', 'tpl_common_long_image', 'tpl_product_image_param'].includes(this.contentTemplateType)
    }
  },
  methods: {
    handlePath(path, size = 1024) {
      return handlePath(path, size, this.isPro)
    },
    // 设置滚动容器高度
    async getScrollHeight() {
      const scrollViewEle = await this.$u.getRect('#scrollView')
      this.scrollHeight = `calc(100vh - ${scrollViewEle.top}px)`
    },
    // 是否显示产品价格
    async queryPriceConfig() {
      const { status, data } = await this.$http('material/priceConfig', { userId: this.userInfo?.id, key: 'showProductPrice' })
      if (!status) {
        return
      }
      this.showPrice = data !== null ? data : true
    },
    // 获取多规格数据
    async getMultiSpecData() {
      const { status, data } = await this.$http('material/listSpecificationById', { id: this.params.articleId }, { hasToast: false })
      if (!status) {
        return
      }
      if (data && data.length) {
        this.specificationList = data.filter((item) => !item.defaultCommodity)
      }
    },
    async getArticleInfo() {
      const api = this.params.categoryId ? 'material/materialArticleDetail' : 'material/getArticleInfoByArticleId'
      if (!this.params.categoryId) {
        delete this.params.categoryId
      }
      const { status, data, message } = await this.$http(api, this.params)
      if (!status) {
        Toast(message || '详情获取失败')
        return
      }
      data.detailContent = JSON.parse(data?.content || '{}')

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

      this.articleInfo = data
      this.articleExist = !!data?.exist
      this.articleInfo.viewNum += 1
      this.rawId = data.raw?.id
      // 设置标题
      if (this.articleInfo?.name) {
        uni.setNavigationBarTitle({
          title: this.articleInfo?.name
        })
      }
      this.behaviorStatus.COLLECT = !!this.articleInfo.hasCollected
      this.behaviorStatus.PRAISE = !!this.articleInfo.hasPraised
    },
    onAiDrawingProduct() {
      this.$jumpTo({
        name: 'ai-drawing-works-replace',
        params: {
          drawType: 'draw_product',
          saveShareType: 'alone_share',
          aiDrawSchemeId: '',
          productId: this.articleInfo.articleId
        }
      })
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
    // 跳转到图片下载
    toDownload() {
      this.handleAllImageVideo()
      this.$jumpTo({
        name: 'download-image-video',
        params: {
          biType: this.options.biType,
          businessType: this.options?.businessType,
          marketClassify: 'ouboli'
        }
      })
    },
    // 底部菜单分享回调
    onShare() {
      this.handleAllImageVideo()
    },
    onChange({ type, value }) {
      if (type === 'CUSTOMER-FAVORITE') {
        if (value === true) {
          this.$store.commit('addFavorite', this.shareData)
        } else {
          this.$store.commit('removeFavoriteByIdAndType', {
            ids: [this.options.articleId],
            shareType: 'product'
          })
        }
      } else if (type === 'COLLECT') {
        if (value) {
          this.articleInfo.collectNum += 1
        } else {
          this.articleInfo.collectNum -= 1
        }
      }
    },
    async getArticleCatalogPath() {
      const params = {
        articleId: this.rawId,
        hostUserId: this.userInfo?.id
      }
      const { status, data } = await this.$http('material/selectArticleCatalogPath', params)
      if (!status) {
        return
      }
      this.articleCatalogPath = data.filter((item) => (this.catalogPath ? item.includes(this.catalogPath) : item.includes('超级导购')))
    },
    //页面滚动
    pageScroll(e) {
      if (e.target && e.target.scrollTop > e.target.scrollHeight / 2) {
        this.showTopBtn = true
      }
    },
    // 返回顶部
    scrollToTop() {
      this.scrollTop = 0 + Math.random()
      this.showTopBtn = false
    }
  },
  async onLoad(query) {
    this.catalogPath = query?.catalogPath
    this.getScrollHeight()
    this.options = query
    this.params = {
      articleId: query.articleId,
      categoryId: query.categoryId
    }
    this.$showLoading('正在加载...')
    await this.getArticleInfo()
    this.getArticleCatalogPath()
    await Promise.all([this.getMultiSpecData(), this.queryPriceConfig()])
    this.initMpCodeUrl()
    this.$hideLoading()
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
</style>
<style lang="scss" scoped>
.pages__product-detail {
  color: #333;
}

.ai-icon {
  position: absolute;
  top: 12rpx;
  right: 12rpx;
  padding: 12rpx 18rpx 10rpx;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 20px;
  z-index: 2;
}
</style>
