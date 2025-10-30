<template>
  <view class="case-detail op-flex-column" :style="styleConfig">
    <sl-navbar :title="caseDetail.title" :searchType="options.businessType"></sl-navbar>
    <view class="project-tabs">
      <sl-u-tabs
        v-if="projectList.length > 1"
        :list="projectList"
        keyName="name"
        lineWidth="40"
        line-height="2"
        lineColor="#4378ff"
        :activeStyle="{
          color: '#4378ff',
          fontWeight: '600'
        }"
        :inactiveStyle="{
          color: '#333',
          fontWeight: '400'
        }"
        itemStyle="height: 94rpx;"
        :scrollable="true"
        :current="curProjectIndex"
        @change="changeProjectTabs"
      ></sl-u-tabs>
    </view>
    <view class="scroll-view-box op-flex-1">
      <scroll-view :style="scrollViewStyle" scroll-y @scroll="pageScroll" :scroll-top="scrollTop">
        <template v-if="caseExist && caseDetail && caseDetailContent">
          <!-- 轮播区域start -->
          <view class="case-detail-info">
            <swiper
              :autoplay="bannerAutoPlay"
              circular
              class="case-swiper"
              v-if="bannerList.length"
              :current="bannerCurrent"
              @change="swiperChange"
            >
              <swiper-item class="case-swiper-item" v-for="(item, index) in bannerList" :key="index">
                <!-- 是否AI出图片 -->
                <view class="ai-icon" @click.stop="onAiDrawing(item.ossKey)" v-if="isImage(item.ossKey)">
                  <sl-icon :name="aiIcon" color="#fff" size="18"></sl-icon>
                </view>
                <sl-image-custom
                  v-if="isImage(item.ossKey)"
                  :src="handlePath(item.ossKey)"
                  width="750rpx"
                  height="600rpx"
                  mode="aspectFill"
                  :previewImages="item.type === 'image' ? casePreviewBannerList : []"
                  :isPreview="true"
                  :watermark="true"
                  :watermarkImage="mpCodeUrl"
                ></sl-image-custom>
                <sl-video
                  v-if="isVideo(item.ossKey)"
                  :isShow="!videoCoverImage"
                  :isPreview="!!videoCoverImage"
                  :src="handlePath(item.ossKey)"
                  :poster="handlePath(videoCoverImage)"
                  width="750rpx"
                  height="600rpx"
                  videoWidth="750rpx"
                  videoHeight="600rpx"
                  radius="8rpx"
                  iconColor="#fff"
                  :autoplay="!videoCoverImage"
                  :loop="true"
                ></sl-video>
              </swiper-item>
            </swiper>
            <view class="case-swiper-720" @click="preview720" v-if="show720Icon">
              <sl-image-custom :src="handlePath(case720)" width="42rpx" height="50rpx" bgColor="none"></sl-image-custom>
              <view class="case-swiper-720-text">点击查看</view>
            </view>
            <view class="case-swiper-indicator">
              <view class="indicator-left"></view>
              <view class="indicator-center">
                <block v-for="item in indicatorList" :key="item.name">
                  <view
                    class="indicator-center-item"
                    :class="{ 'indicator-active': bannerCurrentType === item.type }"
                    @click="changeSwiperCurrent(item.type)"
                    v-if="bannerTabs.includes(item.type)"
                  >
                    {{ item.name }}
                  </view>
                </block>
              </view>
              <view class="indicator-right">{{ bannerNumCurrent }}/{{ bannerList.length }}</view>
            </view>
            <view class="case-detail-view"></view>
          </view>
          <view class="case-detail-content">
            <view class="content-main">
              <view class="content-main-title">{{ caseDetail.title }}</view>
              <view class="content-main-info">
                <view class="content-main-info-behavior">
                  <view class="collect-view">
                    <u-icon
                      :label="`浏览 ${handleCount(caseDetail.viewNum || 0)}`"
                      labelPos="right"
                      labelSize="24rpx"
                      labelColor="#666"
                      name="eye"
                      color="#666"
                      size="15"
                    ></u-icon>
                  </view>
                  <view class="collect-view-line"></view>
                  <view class="collect-view">
                    <u-icon
                      :label="`收藏 ${handleCount(caseDetail.collectNum || 0)}`"
                      labelPos="right"
                      labelSize="24rpx"
                      labelColor="#666"
                      name="star"
                      color="#666"
                      size="15"
                      :customStyle="{
                        paddingTop: '1rpx'
                      }"
                    ></u-icon>
                  </view>
                </view>
                <ExpretComment
                  :caseExist="caseExist"
                  :auditStatus="caseDetail.auditStatus"
                  :detail="auditDetail"
                  v-if="showCommentBtn"
                ></ExpretComment>
              </view>
              <view class="content-main-tags" v-if="caseDetail.type !== 'TEMPLATE_CASE' && tagList.length">
                <view class="main-tag" v-for="(tag, index) in tagList" :key="index">
                  <sl-icon :name="tag.parentTagCode" size="26rpx" color="#666"></sl-icon>
                  <view class="main-tag-label">{{ tag.parentTagValue }}</view>
                  <view class="main-tag-value">{{ tag.tagValue || '-' }}</view>
                </view>
              </view>
              <scroll-view class="material-scroll-x op-flex" scroll-x="true" v-if="materialPhotoList.length">
                <view
                  v-for="(item, index) in materialPhotoList"
                  :key="index"
                  class="op-flex op-flex-column material-scroll-x-item"
                  @click="toManual(item.infoId)"
                >
                  <view class="op-flex-xy-center">
                    <sl-image-custom
                      width="115rpx"
                      height="115rpx"
                      mode="aspectFit"
                      :src="handlePath(item.picture, 720)"
                      radius="16rpx"
                    ></sl-image-custom>
                  </view>
                  <view class="name op-nowrap">{{ item.name }}</view>
                </view>
              </scroll-view>
            </view>
            <view class="content-tab">
              <u-sticky :offset-top="headerHeight" zIndex="100">
                <view class="content-tab-box">
                  <sl-u-tabs
                    :list="caseContent"
                    lineWidth="30"
                    lineColor="#4378ff"
                    :activeStyle="{
                      color: '#4378ff',
                      fontWeight: '600'
                    }"
                    :inactiveStyle="{
                      color: '#333',
                      fontWeight: '400'
                    }"
                    itemStyle="height: 84rpx;"
                    @change="tabsChange"
                  ></sl-u-tabs>
                </view>
              </u-sticky>
              <view class="content-tab-content">
                <ProductAppreciation
                  v-if="currentComponent === 'ProductAppreciation'"
                  ref="ProductAppreciationRef"
                  @hide="hideProductAppreciation"
                  :businessType="options.businessType"
                  :item="currentComponentItem"
                  :dict="ROOT_MCS_case_space"
                ></ProductAppreciation>
                <CraftMaterials
                  v-if="currentComponent === 'CraftMaterials'"
                  :item="currentComponentItem"
                  :craftMaterialList="craftMaterialList"
                  :dict="ROOT_MCS_case_space"
                ></CraftMaterials>
                <DesignEffect
                  v-if="currentComponent === 'DesignEffect'"
                  :item="currentComponentItem"
                  :dict="ROOT_MCS_case_space"
                  @onAiDrawing="onAiDrawing"
                ></DesignEffect>
                <ComplementaryProducts
                  v-if="currentComponent === 'ComplementaryProducts'"
                  :item="currentComponentItem"
                  :dict="ROOT_MCS_case_space"
                ></ComplementaryProducts>
                <InstallationPhotos
                  v-if="currentComponent === 'InstallationPhotos'"
                  :item="currentComponentItem"
                  :dict="ROOT_MCS_case_space"
                ></InstallationPhotos>
                <SalesLanguage
                  ref="SalesLanguageRef"
                  v-if="currentComponent === 'SalesLanguage'"
                  :item="currentComponentItem"
                ></SalesLanguage>
              </view>
            </view>
          </view>
        </template>
        <view v-else>
          <ExpretComment
            v-if="caseDetail && showCommentBtn"
            :caseDetail="caseDetail"
            :caseExist="caseExist"
            :auditStatus="caseDetail.auditStatus"
            :detail="auditDetail"
          ></ExpretComment>
        </view>
        <!-- 猜你喜欢 -->
        <view class="guess-your-like" v-if="relatedCaseList.length && isInset !== 'yes'">
          <view class="guess-your-like-title">
            <view class="title-line"></view>
            <view class="title-text">{{ caseExist ? '猜你喜欢' : '内容已下架，猜你喜欢' }}</view>
            <view class="title-line"></view>
          </view>
          <view class="part-label op-flex-xy-center op-flex-wrap op-flex-between" v-if="relatedCaseList.length">
            <block v-for="(item, index) in relatedCaseList" :key="index">
              <view style="width: calc(50% - 6rpx)">
                <CaseItem :item="item" source="relatedDetail" :isInset="isInset"></CaseItem>
              </view>
            </block>
          </view>
        </view>

        <!-- 底部分享区占位 -->
        <view class="safe-padding-bottom" style="height: 100rpx"></view>
      </scroll-view>
    </view>
    <!-- 底部分享区 -->
    <ShareFooter
      :biType="options.biType"
      detailType="case"
      v-if="caseDetail && isInset !== 'yes' && caseExist"
      :businessId="caseId"
      :businessName="caseDetail.title"
      :businessType="options.businessType"
      :caseType="options.businessType"
      v-model="behaviorStatus"
      :shareData="shareData"
      :list="shareFooterList"
      @change="behaviorStatusChange"
      @behaviorRequire="behaviorRequire"
      @download="toDownload"
      @share="onShare"
      :detail="caseDetail"
      :timelineIsShow="true"
      :showVote="showVote"
      @vote="onVote"
    ></ShareFooter>

    <!-- 全屏演示弹窗 -->
    <CaseLandscapePopup
      ref="caseLandscapePopupRef"
      :options="options"
      @confirm="landscapeConfirm"
      :url720="fullViewUrl"
    ></CaseLandscapePopup>

    <FloatIcons
      :showFastPrice="false"
      :biType="options.biType"
      :addFavoriteParams="shareData"
      :designParams="{ caseId, aiDesignId }"
      @yanshi="handleYanshi"
      :showTopBtn="showTopBtn"
      @scrollToTop="scrollToTop"
      @showMask="setStyle"
      v-if="isInset !== 'yes' && caseExist"
    />
    <AiDrawingSwitch ref="AiDrawingSwitchRef" />
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import {
  btnCollector,
  handleCount,
  isExistHeader,
  objectToStyle,
  handlePathV2,
  hideHeader,
  hideHeaderBackBtn,
  getQrCodeCreate,
  isImage,
  isVideo
} from '@/utils/tools'
import { BEHAVIOR_REQUIRE_CASE_DETAIL } from '@/utils/_var'
import ProductAppreciation from './components/ProductAppreciation.vue'
import DesignEffect from './components/DesignEffect.vue'
import ComplementaryProducts from './components/ComplementaryProducts.vue'
import InstallationPhotos from './components/InstallationPhotos.vue'
import CraftMaterials from './components/CraftMaterials.vue'
import SalesLanguage from './components/SalesLanguage.vue'
import ExpretComment from './components/ExpretComment.vue'

import CaseItem from '@/components/business/case-scroll-list/item.vue'
import FloatIcons from '@/root-components/float-icons'
import CaseLandscapePopup from '../../components/case-landscape-popup'
import ShareFooter from '@/root-components/share-footer'
import AiDrawingSwitch from '@/pages-case/components/ai-drawing-switch'
import { ACCESS_TOKEN } from '@/utils/_var'
import { Confirm } from '@/utils/dialog'
import { toLoginPage } from '@/utils/uniapi.js'

import env from '@/utils/env'
const titleBg = `${env.ossUrl}/MTDS/sale-tool-frontend/images/case/caseTitleBg.png`
const aiIcon = `${env.ossUrl}/MTDS/sale-tool-frontend/images/case/icon/ai.png`

const auditStatus = {
  DRAFT: '草稿',
  AUDITING: '审核中',
  PASS: '审核通过',
  NO_PASS: '审核不通过'
}

export default {
  components: {
    CaseItem,
    ShareFooter,
    FloatIcons,
    CaseLandscapePopup,
    ProductAppreciation,
    CraftMaterials,
    DesignEffect,
    ComplementaryProducts,
    InstallationPhotos,
    SalesLanguage,
    ExpretComment,
    AiDrawingSwitch
  },
  provide: {
    titleBg
  },
  data() {
    return {
      showCommentBtn: false,
      showTopBtn: false, //是否显示返回顶部按钮，默认不显示
      scrollTop: 0,
      styleConfig: '',
      options: null,
      isBack: 'yes', // 是否显示返回按钮 默认显示
      hideHead: null, // 是否隐藏导航栏 默认显示 yes
      isInset: null, // 是否外部引入 当前页面主要用于快速设计引入判断
      // 是否显示页面
      isOnShow: false,
      // 案例ID
      caseId: null,
      aiDesignId: null,
      // 案例详情数据
      caseDetail: null,
      caseDetailContent: null,
      // 用户行为状态
      behaviorStatus: {
        // 点赞
        PRAISE: false,
        // 收藏
        COLLECT: false,
        // 标记客户喜欢
        'CUSTOMER-FAVORITE': false
      },
      relevantTags: [], // 相关标签
      relevantTagsMore: false, // 查看更多相关标签
      relatedCaseList: [], // 猜你喜欢
      hasChugui: false, // 相关标签中是否包含橱柜
      isLoad: false, // 是否加载完毕
      caseExist: true, // 案例是否存在 默认存在
      mpCodeUrl: '', // 小程序二维码
      topPlaceholderHeight: 44, // 顶部占位符高度px
      previewVideos: [],
      showVote: false,
      indicatorList: [
        { name: '视频', type: 'video' },
        { name: '720', type: '720view' },
        { name: '图片', type: 'image' }
      ],
      bannerAutoPlay: true,
      bannerList: [],
      bannerCurrent: 0,
      bannerNumCurrent: 1,
      bannerTabs: [],
      bannerCurrentType: 'image',
      fullViewUrl: '',
      videoCoverImage: '',
      caseContent: [],
      currentComponent: 'ProductAppreciation',
      currentComponentItem: null,
      ROOT_MCS_case_space: [],
      allImages: [],
      case720: '/MTDS/sale-tool-frontend/images/common/case720.png',
      auditDetail: null,
      materialPhotoList: [], // 有封面图的材料列表
      craftMaterialList: [], // 工艺材料列表
      codeList: [],
      caseMap: {},
      curProjectIndex: 0,
      isShowRelation: false,
      aiIcon
    }
  },
  computed: {
    ...mapGetters(['favoriteJustAdded', 'userInfo']),
    // 720图标显示
    show720Icon() {
      return this.bannerCurrentType === '720view'
    },
    tagList() {
      const showTags = ['loupan', 'fengge', 'huxing', 'mianji']
      const { tagList = [] } = this.caseDetail || {}
      const list = tagList.filter((item) => showTags.includes(item.parentTagCode)) || []
      if (this.caseDetailContent?.caseHouseProjectName) {
        list.push({
          parentTagValue: '楼盘',
          parentTagCode: 'loupan',
          tagValue: this.caseDetailContent?.caseHouseProjectName
        })
      }
      return list
    },
    headIsExist() {
      let header = false
      /* #ifdef H5 */
      header = isExistHeader()
      /* #endif */
      return header
    },
    headerHeight() {
      return this.headIsExist ? 43 : 0
    },
    scrollViewStyle() {
      return objectToStyle({
        // height: `calc(100vh - ${this.headerHeight}px)`,
        height: '100%',
        position: 'relative'
      })
    },
    brandTag() {
      const tagTypes = this?.caseDetail?.tagTypes || []
      const brandTag = tagTypes.reduce((prev, next) => {
        const tags = next?.tags || []
        if (next.code === 'brand') {
          prev.push(...tags.map((item) => item.code))
        } else if (next.code === 'brand_category') {
          prev.push(...tags.map((item) => item.code.split('-')[0]))
        }
        return prev
      }, [])
      return brandTag
    },
    casePreviewBannerList() {
      const list = []
      this.bannerList.forEach((item) => {
        if (item.type === 'image') {
          list.push({
            url: this.handlePath(item.ossKey),
            type: 'IMAGE'
          })
        }
      })
      return list
    },
    // 分享带的参数。
    shareData() {
      const brandTag = this.brandTag
      const UserFindActiveBrand = brandTag.includes('brand_oboni') ? 'brand_oboni' : brandTag.includes('brand_oppein') ? 'brand_oppein' : ''
      return {
        shareType: 'case',
        businessType: this.options?.businessType,
        caseId: this.caseId,
        title: this.caseDetail?.title,
        image: this.caseDetail?.coverImg && this.handlePath(this.caseDetail?.coverImg),
        isOboli: this.isOboli,
        isOboni: this.isOboni,
        activeBrand: UserFindActiveBrand,
        isShowRelation: this.isShowRelation
      }
    },
    isOboli() {
      if (this.brandTag.includes('brand_oppein')) {
        return ''
      }
      return this.brandTag.includes('brand_oboli') ? 'yes' : ''
    },
    isOboni() {
      if (this.brandTag.includes('brand_oppein')) {
        return ''
      }
      return this.brandTag.includes('brand_oboni') ? 'yes' : ''
    },
    shareFooterList() {
      if (this?.options?.businessType === 'GUILEITUIJIAN_CASE') {
        return ['CUSTOMER-FAVORITE']
      }
      return ['CUSTOMER-FAVORITE', 'COLLECT']
    },
    auditStatusInfoList() {
      return [
        { label: '审核状态', value: auditStatus[this.caseDetail?.auditStatus] || '' },
        { label: '原因', value: this.caseDetail?.auditRemark || '' }
      ].filter(({ value }) => value)
    },
    projectList() {
      return Object.keys(this.caseMap).map((key, i) => ({ key, name: this.caseMap[key].title || `方案${i + 1}` }))
    }
  },
  destroyed() {
    uni.$off('removeFavoriteList') // 是否喜欢状态
  },
  methods: {
    ...mapActions(['userInfoInit', 'getDictSimple']),
    isImage,
    isVideo,
    handleCount,
    handlePath(path, size = 720) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    biCollectFn() {
      btnCollector(`sale-tool-${this.options.biType}-detail-click`)
    },
    hideProductAppreciation() {
      this.caseContent = this.caseContent.filter((item) => {
        return item.caseModuleTypeCode !== 'ProductAppreciation'
      })
      if (this.caseContent.length) {
        this.currentComponent = this.caseContent[0].caseModuleTypeCode
        this.currentComponentItem = this.caseContent[0]
        this.caseDetailContent.moduleList = this.caseDetailContent.moduleList.filter((item) => {
          return item.caseModuleTypeCode !== 'ProductAppreciation'
        })
      }
    },
    // 点击tab切换轮播图
    changeSwiperCurrent(type) {
      if (type === '720view') {
        this.bannerCurrent = 0
        return
      }
      this.bannerList.some((item, index) => {
        return item.type === type && (this.bannerCurrent = index)
      })
    },
    // 点击swiperItem
    swiperItemClick(i) {
      const type = this.bannerList[i]['type']
      if (type === 'image') {
        const imageList = this.bannerList.reduce((pre, cur) => {
          if (cur.type === 'image') {
            pre.push(cur.fullPath)
          }
          return pre
        }, [])
        const current = imageList.findIndex((item) => item === this.bannerList[i].ossKey)
        uni.previewImage({
          current: current, // 当前显示图片的http链接
          urls: imageList,
          indicator: 'default'
        })
      }
      if (type === 'video') {
        uni.setStorageSync('preview-video', this.bannerList[i].ossKey)
        /* router.push({
          name: 'preview-video'
        }) */
      }
    },
    preview720() {
      let _url720 = this.fullViewUrl
      if (_url720.includes('jiajutech.com')) {
        _url720 = _url720 + '&hideDesigner=1'
      }
      this.$jumpTo({
        name: 'h5',
        params: { page: encodeURIComponent(_url720), title: '720全景' }
      })
    },
    // 详情组件切换
    tabsChange(e) {
      this.currentComponent = e.caseModuleTypeCode
      this.currentComponentItem = e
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
    },
    //遮罩层打开样式修改
    setStyle(e) {
      if (e) {
        this.styleConfig = `height: 100vh;overflow: hidden;`
      } else {
        this.styleConfig = ''
      }
    },
    behaviorRequire() {
      this.$storage.setItem(BEHAVIOR_REQUIRE_CASE_DETAIL, this.caseDetail)
      this.$jumpTo({ name: 'local-case-edit', params: { fromApplication: 'requireBtn' } })
    },
    async getDict() {
      const resData = await this.getDictSimple({
        type: 'ROOT_MCS_case_space',
        restart: true
      })
      this.ROOT_MCS_case_space = resData
    },
    // 新获取案例详情
    async getCaseDetail() {
      try {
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
        if (this.isShowRelation && this.caseMap[this.caseId]?.data) {
          this.caseDetail = this.caseMap[this.caseId]?.data
          this.setContent(this.caseDetail, true)
          return
        }
        const { status, data, message } = await this.$http('case/getCaseDetailV2', { caseId: this.caseId }, { loading: '获取案例中' })
        if (!status) {
          this.$Toast(message || '详情获取失败')
          return
        }
        this.isLoad = true
        const { raw = {} } = data
        this.caseDetail = { ...data, tagList: raw?.tagList || [] }
        if (this.isShowRelation) {
          if (!this.caseMap[this.caseId]) {
            this.caseMap[this.caseId] = { title: data.title, data: this.caseDetail }
          } else {
            this.caseMap[this.caseId].data = this.caseDetail
          }
        }

        this.setContent(data)
      } catch (error) {
        console.error('getDetail', error)
      }
    },
    setContent(data, isLocal = false) {
      this.caseExist = !!data?.exist
      const { raw = {} } = data
      if (!raw?.content) {
        return
      }
      const content = raw?.content ? JSON.parse(raw.content) : {}
      this.caseDetailContent = content
      if (!isLocal) {
        this.caseDetail.viewNum += 1
      }
      // 设置视频封面图
      if (content?.videoCoverImage?.length) {
        this.videoCoverImage = handlePathV2({ path: content?.videoCoverImage[0]['ossKey'], process: 720 })
      }
      // 设置 轮播图
      this.bannerList = (content.loopImageList || []).map((item) => {
        item.fullPath = handlePathV2({ path: item.ossKey, process: 720 })
        if (isImage(item.ossKey)) {
          item.type = 'image'
          !this.bannerTabs.includes('image') && this.bannerTabs.push('image')
        }
        if (isVideo(item.ossKey)) {
          item.type = 'video'
          !this.bannerTabs.includes('video') && this.bannerTabs.push('video')
        }
        return item
      })
      // 720插入轮播图首位
      if (content.fullViewUrl) {
        this.bannerList.unshift({
          fullPath: handlePathV2({ path: raw.coverImage, process: 720 }),
          ossKey: handlePathV2({ path: raw.coverImage, process: 720 }),
          url: content.fullViewUrl,
          type: '720view'
        })
        this.bannerTabs.push('720view')
        // 720全景图地址
        let url720 = content.fullViewUrl || ''
        if (url720.includes('yun.kujiale.com')) {
          url720 = url720.replace('yun.kujiale.com', 'pano292.p.kujiale.com')
        } else if (url720.includes('www.kujiale.com')) {
          url720 = url720.replace('www.kujiale.com', 'pano292.p.kujiale.com')
        } else if (url720.includes('kujiale.com') && !url720.includes('pano292')) {
          url720 = url720.replace('kujiale.com', 'pano292.p.kujiale.com')
        }
        this.fullViewUrl = url720
      }
      // 将banner图排序显示(根据指示器的顺序生成排序依据)
      const typeSort = Object.fromEntries(this.indicatorList.map((x, i) => [x.type, i]))
      this.bannerList = this.bannerList.sort((a, b) => typeSort[a.type] - typeSort[b.type])
      // 判断：有视频且没有视频封面图，轮播图不自动切换，bannerAutoPlay设置为false
      this.bannerAutoPlay = !(this.bannerList.some((item) => item.type === 'video') && !this.videoCoverImage)
      this.bannerCurrentType = this.bannerList[0]?.type || 'image'

      const sortObj = {
        ProductAppreciation: 1,
        DesignEffect: 2,
        ComplementaryProducts: 3,
        CraftMaterials: 4,
        InstallationPhotos: 5,
        SalesLanguage: 6
      }
      const hasData = (arr = []) => {
        if (!arr.length) {
          return false
        }
        let has = false
        arr.forEach((item) => {
          Object.keys(item).forEach((key) => {
            if (item[key] && item[key].length && key !== 'id') {
              has = true
            }
          })
        })
        return has
      }
      // const list = content?.moduleList.filter((item) => {
      //   return item.caseModuleTypeCode !== 'CraftMaterials'
      // })

      // 设置tabs
      this.caseContent = content?.moduleList
        .map((item) => {
          item.name = item.caseModuleType
          item.sort = sortObj[item.caseModuleTypeCode]
          return item
        })
        .sort((a, b) => a.sort - b.sort)
        .filter((item) => {
          if (item.caseModuleTypeCode === 'ProductAppreciation') {
            if (hasData(item?.caseIntroductionList || []) || hasData(item?.houseImageList || []) || hasData(item?.spaceList || [])) {
              return true
            }
          } else if (item.caseModuleTypeCode === 'CraftMaterials') {
            const codeList = []
            item?.spaceList.forEach((item) => {
              item?.technologyList.forEach((i) => {
                i?.value.forEach((j) => {
                  if (!codeList.includes(j)) {
                    codeList.push(j)
                  }
                })
              })
            })
            this.codeList = codeList
            return hasData(item?.spaceList || [])
          } else if (item.caseModuleTypeCode === 'DesignEffect') {
            const {
              caseIntroductionList = [],
              huxingtuAttachmentList = [],
              caipingtuAttachmentList = [],
              shijingtuAttachmentList = [],
              pinxuantuAttachmentList = [],
              spaceList = [],
              relationGoodCaseIdList = [],
              relationLocalCaseIdList = []
            } = item
            return (
              hasData(caseIntroductionList || []) ||
              hasData(huxingtuAttachmentList || []) ||
              hasData(caipingtuAttachmentList || []) ||
              hasData(shijingtuAttachmentList || []) ||
              hasData(pinxuantuAttachmentList || []) ||
              hasData(spaceList || []) ||
              hasData(relationGoodCaseIdList || []) ||
              hasData(relationLocalCaseIdList || [])
            )
          } else if (item.caseModuleTypeCode === 'ComplementaryProducts') {
            return hasData(item?.spaceList || [])
          } else if (item.caseModuleTypeCode === 'InstallationPhotos') {
            return hasData(item?.spaceList || [])
          } else if (item.caseModuleTypeCode === 'SalesLanguage') {
            return hasData(item?.salesLanguageList || [])
          }
          return false
        })
      this.handleBanner(this.caseContent)
      this.currentComponent = this.caseContent[0].caseModuleTypeCode
      this.currentComponentItem = this.caseContent[0]
      this.behaviorStatus.COLLECT = this.caseDetail.actions.includes('COLLECT')
      this.behaviorStatus.PRAISE = this.caseDetail.actions.includes('PRAISE')
      this.behaviorStatus['CUSTOMER-FAVORITE'] = this.favoriteJustAdded.some((x) => x.caseId === this.caseDetail.id)
    },
    // 获取本地案例的审批意见
    async getAuditDetail() {
      const { status, data, message } = await this.$http('case/getAuditDetail', { caseId: this.caseId }, { loading: '获取案例中' })
      if (!status) {
        this.$Toast(message || '审批意见获取失败')
        return
      }
      this.showCommentBtn = !!data
      this.auditDetail = data
      console.log('getAuditDetail', data)
    },
    handleBanner(module = []) {
      // 【（加急）新案例详情页轮播图规则优化】https://www.tapd.cn/tapd_fe/42063545/story/detail/1142063545001163683
      // 针对导购工具/会员中心/ihome小程序/欧铂尼（即我部负责开发且数据用到了新内容平台案例的应用）的案例详情页（总部展厅/精品案例/定制柜类/本地案例）的轮播图规则，
      // 当后台的轮播图字段维护了图片视频，则直接取该字段展示，
      // 若该字段无轮播图，则默认取各空间前2张图片（若有数据的空间不够2张则取1张），直至取到第8张作为数量上线，作为轮播图展示。
      const bannerImgList = this.bannerList.filter(({ type }) => type === 'image')
      if (bannerImgList.length) {
        return
      }
      if (!module || !module.length) {
        return
      }
      const designEffectArr = module.filter((item) => item?.caseModuleTypeCode === 'DesignEffect') || []
      !this.bannerTabs.includes('image') && this.bannerTabs.push('image')
      let list = this.$deepClone(this.bannerList)
      designEffectArr &&
        designEffectArr.length &&
        designEffectArr[0].spaceList.forEach((item) => {
          list = list.concat(
            item.spaceImageList
              .filter((file) => !isVideo(file.coverImage.ossKey))
              .slice(0, 2)
              .map((file) => {
                return {
                  ...file.coverImage,
                  url: handlePathV2({ path: file.coverImage.ossKey, process: 720 }),
                  type: 'image'
                }
              })
          )
        })
      this.bannerList = list.slice(0, 8)
    },
    // 获取猜你案例列表
    async getRelatedCaseList() {
      if (!this.caseId) {
        return
      }
      const params = {
        caseId: this.caseId,
        pageSize: '10',
        caseType: this.options?.businessType || this.caseDetail?.type
      }
      const { status, data } = await this.$http('case/guessYourLikesCase', params)
      if (!status) {
        return
      }
      this.relatedCaseList = (data || []).reduce((prev, next) => {
        if (next.id !== this.caseId) {
          prev.push({
            businessType: this.caseDetail?.type,
            groupOptions: this.options,
            ...next,
            // 这个要特殊处理一下，详情里的列表
            biType: this.options.biType,
            isDetail: true
          })
        }
        return prev
      }, [])
    },
    swiperChange({ detail }) {
      this.bannerNumCurrent = detail.current + 1
      this.bannerCurrentType = this.bannerList[detail.current].type
    },
    behaviorStatusChange({ type, value }) {
      if (type === 'CUSTOMER-FAVORITE') {
        if (value === true) {
          this.$store.commit('addFavorite', this.shareData)
        } else {
          this.$store.commit('removeFavoriteByIdAndType', {
            ids: [this.caseId],
            shareType: 'case'
          })
        }
      } else if (type === 'COLLECT') {
        if (value) {
          this.caseDetail.collectNum += 1
          this.caseDetail.actions.push('COLLECT')
        } else {
          this.caseDetail.collectNum -= 1
          this.caseDetail.actions = this.caseDetail.actions.filter((item) => item !== 'COLLECT')
        }
      }
    },
    // 处理所有图片、视频
    handleAllImageVideo() {
      if (!this.caseDetailContent) {
        return
      }
      const content = JSON.stringify(this.caseDetailContent)
      const imgReg = /ossKey":".*?"/gi
      const arr = content.match(imgReg) // arr 为包含所有img标签的数组
      const urlArr = arr.map((item) => {
        const imgUrl = item.replace(/ossKey":"/g, '').replace(/"/g, '')
        return this.handlePath(imgUrl)
      })
      this.allImages = [...new Set(urlArr)]
      this.$storage.setItem('downloadIV', [...new Set(urlArr)])
      this.$storage.setItem('downloadIVMpCodeUrl', this.mpCodeUrl)
      const _options = this.$deepClone(this.options) || {}
      _options.businessType = this.options?.businessType || this.caseDetail?.type
      _options.businessType = this.options?.businessType || this.caseDetail?.type
      _options.marketClassify = this.isOboli ? 'ouboli' : ''
      _options.shareData = this.shareData
      // 本地案例中的分享话术字段
      _options.shareSpeech = this.caseDetail?.shareSpeech || ''
      this.$storage.setItem('downloadIVMpOptions', _options)
      this.$refs.ProductAppreciationRef && this.$refs.ProductAppreciationRef.setDownloadIV()
    },
    // 跳转到图片下载
    toDownload() {
      this.handleAllImageVideo()
      this.$jumpTo({
        name: 'download-image-video',
        params: {
          biType: this.options.biType,
          businessType: this.options?.businessType || this.caseDetail?.type,
          marketClassify: this.isOboli ? 'ouboli' : ''
        }
      })
    },
    // 底部菜单分享回调
    onShare() {
      this.handleAllImageVideo()
    },
    // 跳转到演示页面
    handleYanshi() {
      this.$refs.caseLandscapePopupRef && this.$refs.caseLandscapePopupRef.show()
    },
    landscapeConfirm(type) {
      if (type === 'images') {
        this.$jumpTo({
          name: 'case-info-landscape',
          params: this.options
        })
      } else if (type === '720') {
        this.$jumpTo({
          name: 'case-h5-720-landscape',
          params: {
            page: encodeURIComponent(this.fullViewUrl),
            title: this.caseDetail?.title || '案例',
            opCollectId: 'sale-tool-page-h5-720quanjingtu'
          }
        })
      }
    },
    // 初始化小程序二维码
    async initMpCodeUrl() {
      const qrcodeRes = await getQrCodeCreate(this.shareData)
      if (qrcodeRes.qrcodeUrl) {
        this.mpCodeUrl = qrcodeRes.qrcodeUrl
      }
    },
    async onVote() {
      const params = {
        businessId: this.caseId,
        businessName: this.caseDetail.title,
        businessType: 'LOCAL_CASE',
        actionType: 'VOTE'
      }

      const { status } = await this.$http('case/behaviorCreate', params, { loading: 'Loading...' })

      if (status) {
        this.$Toast('投票成功')
      }
    },
    // 通过编码查询销技文章,有封面图的材料列表、工艺材料完整列表
    async getCmsInfoByCodeList() {
      if (!this.codeList.length) {
        return
      }
      const { status, data } = await this.$http('business/selectCmsInfoByCodeList', {
        codeList: this.codeList
      })
      if (!status) {
        return
      }
      // 有封面图的材料列表
      this.materialPhotoList = data?.materialList || []
      // 工艺材料完整列表
      this.craftMaterialList = data?.codeList || []
    },
    toManual(infoId) {
      if (!infoId) {
        return
      }
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${env.manualUrl}/pages/detail/index?articleId=${infoId}`),
          title: '销技手册'
        }
      })
    },
    async getRelationArticles() {
      if (!this.isShowRelation) {
        return
      }
      const { status, data } = await this.$http('case/findRelationArticles', { articleId: this.caseId })
      if (!status || !data) {
        return
      }
      // 查询关联的文章（不包括自己）
      for (let i = 0; i < data.length; i++) {
        const d = data[i]
        if (d.articleStatus !== 'published') {
          continue
        }
        const title = d.articleName || d.articleTitle
        if (!this.caseMap[d.articleId]) {
          // this.caseMap[d.articleId] = { title }
          this.$set(this.caseMap, d.articleId, { title })
        } else {
          this.caseMap[d.articleId].title = title
        }
      }
    },
    async changeProjectTabs(item) {
      this.curProjectIndex = item.index
      this.caseId = item.key
      uni.showLoading()
      await this.getCaseDetail()
      await this.getCmsInfoByCodeList()
      this.getRelatedCaseList()
      await this.initMpCodeUrl()
      this.handleAllImageVideo()
      uni.hideLoading()
    },
    onAiDrawing(imgUrl) {
      this.$refs.AiDrawingSwitchRef.show(imgUrl)
    }
  },
  onShow() {
    this.isOnShow = true
    if (this.currentComponent === 'SalesLanguage') {
      this.$refs.SalesLanguageRef && this.$refs.SalesLanguageRef.getPraise()
    }
  },
  async onLoad(query) {
    this.isShowRelation = query.isShowRelation
    if (query.token) {
      this.$store.commit('setToken', query.token)
      this.$storage.setItem(ACCESS_TOKEN, query.token)
      await this.userInfoInit()
    }
    this.options = query
    this.caseId = query.caseId
    this.isBack = query.isBack || 'yes'
    this.isInset = query.isInset
    this.hideHead = query.hideHead
    this.showVote = Boolean(query.vote)

    if (this.isBack === 'no') {
      hideHeaderBackBtn()
    }
    if (this.hideHead === 'yes') {
      hideHeader()
    }

    this.caseDetail = null
    await this.getRelationArticles()
    await this.getCaseDetail()
    await this.getCmsInfoByCodeList()
    await this.getDict()
    console.log('localCaseScope', this.localCaseScope)
    this.localCaseScope === 'self' && (await this.getAuditDetail())
    // 猜你喜欢
    this.getRelatedCaseList()
    await this.initMpCodeUrl()
    this.handleAllImageVideo()
    uni.$on('removeFavoriteList', (val) => {
      if (this.caseDetail && this.caseDetail.id && val.length) {
        const caseDetailId = this.caseDetail.id
        if (val.includes(caseDetailId)) {
          this.behaviorStatus['CUSTOMER-FAVORITE'] = false
        }
      }
    })
    console.log('biType', this.options.biType)
    console.log('businessType', this.options.businessType)
    console.log('shareData', this.shareData)
  },
  onHide() {
    this.isOnShow = false
  },
  onunload() {
    this.$storage.removeItem('downloadIV')
    this.$storage.removeItem('downloadIVMpCodeUrl')
    this.$storage.removeItem('downloadIVMpOptions')
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
uni-page-wrapper {
  height: 100% !important;
  position: absolute !important;
}
</style>
<style lang="scss" scoped>
// 新样式
.case-detail :deep(.wd-tabs__nav-item) {
  box-sizing: border-box;
  padding: 0;
  font-size: 32rpx;
}
.case-detail :deep(.wd-tabs__line) {
  background: #4378ff;
  bottom: 0;
}
.case-detail {
  position: relative;
  height: 100vh;
  .project-tabs {
    background: #fff;
  }
  .scroll-view-box {
    overflow: hidden;
  }
  .case-detail-info {
    position: relative;
    .case-swiper {
      background: #000;
      width: 100%;
      height: 600rpx;
      z-index: 1;
      .case-swiper-item {
        width: 100%;
        height: 100%;
        position: relative;
        display: flex;
        align-items: center;
      }
    }
    .case-swiper-720 {
      position: absolute;
      left: 50%;
      top: 50%;
      margin-left: -59rpx;
      margin-top: -59rpx;
      background: #00000066;
      width: 118rpx;
      height: 118rpx;
      border-radius: 118rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      .case-swiper-720-text {
        font-size: 20rpx;
        font-weight: 400;
        color: #fff;
      }
    }
    .case-swiper-indicator {
      position: absolute;
      bottom: 70rpx;
      box-sizing: border-box;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 36rpx;
      .indicator-left {
        height: 40rpx;
        background: none;
        padding: 4rpx 14rpx;
        font-size: 0rpx;
        font-weight: 400;
      }
      .indicator-center {
        height: 50rpx;
        background: #00000066;
        border-radius: 30rpx;
        display: flex;
        align-items: center;
        color: #fff;
        .indicator-center-item {
          height: 50rpx;
          line-height: 50rpx;
          padding: 0 32rpx;
          font-size: 26rpx;
        }
        .indicator-active {
          background: #4378ff;
          border-radius: 30rpx;
          font-weight: 600;
        }
      }
      .indicator-right {
        height: 40rpx;
        line-height: 40rpx;
        background: #00000066;
        border-radius: 30rpx;
        padding: 4rpx 14rpx;
        color: #fff;
        font-size: 24rpx;
        font-weight: 400;
      }
    }
    .case-detail-view {
      position: absolute;
      bottom: -4rpx;
      width: 100%;
      height: 44rpx;
      background: #fff;
      border-radius: 32rpx 32rpx 0 0;
    }
  }
  .case-detail-content {
    background: #fff;
    .content-main {
      padding: 0 30rpx 0 30rpx;
      .content-main-title {
        font-size: 44rpx;
        font-weight: 600;
        color: #333;
        margin-bottom: 24rpx;
      }
      .content-main-info {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 64rpx;
        .content-main-info-behavior {
          display: flex;
          align-items: center;
          .collect-view {
            display: flex;
            align-items: center;
            .collect-view-text {
              margin-left: 10rpx;
            }
          }
          .collect-view-line {
            height: 28rpx;
            border-right: 1rpx solid #d8d8d8;
            margin: 0 14rpx;
          }
        }
      }
      .content-main-tags {
        background: #f1f3f5;
        border-radius: 16rpx;
        padding: 24rpx 36rpx 8rpx;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        font-size: 26rpx;
        .main-tag {
          display: flex;
          align-items: center;
          width: 50%;
          box-sizing: border-box;
          margin-bottom: 16rpx;
          .main-tag-label {
            min-width: 60rpx;
            margin-left: 16rpx;
            color: #666;
          }
          .main-tag-value {
            margin-left: 32rpx;
            flex: 1;
          }
        }
      }
    }
    .content-tab {
      margin-top: 36rpx;
      box-sizing: border-box;
      .content-tab-box {
        background: #fff;
        border-bottom: 1rpx solid #f1f3f5;
      }
      .content-tab-content {
        padding: 36rpx 30rpx;
        box-sizing: border-box;
        width: 100%;
      }
    }
    .material-scroll-x {
      display: flex;
      align-items: center;
      margin-top: 25rpx;
      white-space: nowrap;
      width: 100%;
      box-sizing: border-box;
      .material-scroll-x-item {
        display: inline-block;
        // width: calc((100% - 115rpx) / 4);
        width: 115rpx;
        text-align: center;
        font-weight: 400;
        font-size: 28rpx;
        border-radius: 8rpx;
        padding-right: 12rpx;
        .name {
          line-height: 33rpx;
          font-size: 24rpx;
          font-family: PingFangSC-Regular;
          font-weight: 400;
          color: #333333;
          text-align: center;
          padding-top: 8rpx;
        }
      }
      .material-tags-item {
        width: 115rpx;
        height: 115rpx;
        border: 1rpx solid #f5f5f5;
        overflow: hidden;
        border-radius: 6rpx;
      }
    }
  }
  .relation-tags {
    margin-top: 24rpx;
    padding: 30rpx;
    background: #fff;
    .relation-tags-title {
      font-size: 36rpx;
      font-weight: 500;
      color: #333;
    }
    .relation-tags-list {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      .relation-tags-item {
        margin-top: 24rpx;
        width: 160rpx;
        height: 64rpx;
        text-align: center;
        line-height: 64rpx;
        padding: 0 10rpx;
        box-sizing: border-box;
        font-size: 26rpx;
        font-weight: 400;
        color: #666;
        background: #eff0f3;
        border-radius: 8rpx;
        word-break: break-all;
        overflow: hidden;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        line-clamp: 1;
        -webkit-line-clamp: 1;
      }
    }
    .relation-tags-more {
      margin-top: 24rpx;
      font-size: 24rpx;
      font-weight: 400;
      color: #999;
      display: flex;
      align-items: center;
      justify-content: center;
      .more-text {
        margin-right: 10rpx;
      }
    }
  }
}
.case-audit {
  margin-bottom: 32rpx;
  padding: 0 24rpx;
  .case-audit-item {
    display: flex;
    align-items: flex-start;
    margin-bottom: 4rpx;
    .item-label {
      width: 140rpx;
      margin-right: 16rpx;
      color: #999;
    }
    .item-value {
      word-break: break-all;
    }
  }
}
.guess-your-like {
  padding: 0 20rpx 36rpx;
  .guess-your-like-title {
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 36rpx 0;
    .title-line {
      width: 60rpx;
      height: 2rpx;
      background: #d8d8d8;
    }
    .title-text {
      padding: 0 30rpx;
      font-size: 36rpx;
      font-weight: 500;
      color: #666;
    }
  }
}
// AI icon entry
.ai-icon {
  position: absolute;
  right: 18rpx;
  top: 18rpx;
  z-index: 99;
  padding: 12rpx 18rpx 10rpx;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
