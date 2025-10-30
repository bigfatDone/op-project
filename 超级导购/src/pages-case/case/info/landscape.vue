<template>
  <view class="sale-tool-info">
    <sl-menu-button-left-area :showBack="true" :roundBack="true" :homeBack="true" backColor="#fff"></sl-menu-button-left-area>
    <scroll-view :style="scrollViewStype" scroll-y v-if="caseDetail">
      <!-- 轮播区域start -->
      <view class="banner" v-if="caseBannerList.length">
        <swiper :autoplay="true" :current="currentNum" :style="{ height: swiperHeight + 'px' }" @change="swiperChange">
          <swiper-item v-for="(item, index) in caseBannerList" :key="index">
            <view>
              <view v-if="item.type === 'VIDEO'">
                <sl-video
                  videoWidth="750rpx"
                  :videoHeight="swiperHeight + 'px'"
                  :isShow="true"
                  :src="handlePath(item.url)"
                  :key="index"
                ></sl-video>
              </view>
              <view v-else>
                <sl-image-custom
                  :src="handlePath(item.url, 1440)"
                  width="100%"
                  :height="swiperHeight"
                  :previewImages="casePreviewBannerList"
                  :isPreview="true"
                  :watermark="true"
                  :watermarkImage="mpCodeUrl"
                ></sl-image-custom>
              </view>
              <view v-if="item.type === 'PANORAMA'" class="banner-panorama op-flex-xy-center" @click="to720Page">
                <view class="banner-panorama-content">
                  <sl-icon
                    label="点击查看"
                    labelPos="bottom"
                    labelSize="26rpx"
                    labelColor="#fff"
                    space="10"
                    name="Dxuanzhuan"
                    color="#FFFFFF"
                    size="50"
                  ></sl-icon>
                </view>
              </view>
            </view>
          </swiper-item>
        </swiper>
        <view class="banner-type op-flex-x-center" v-if="isShowBannerItem">
          <view
            :class="{ active: bannerActive === caseFilesTypes.VIDEO.type }"
            v-if="caseFilesTypes.VIDEO.children.length"
            class="op-flex-1 banner-type-item"
            @click="bannerTypeChange(caseFilesTypes.VIDEO)"
          >
            {{ caseFilesTypes.VIDEO.name }}
          </view>
          <view
            :class="{ active: bannerActive === caseFilesTypes.PANORAMA.type }"
            v-if="caseFilesTypes.PANORAMA.children.length"
            class="op-flex-1 banner-type-item"
            @click="bannerTypeChange(caseFilesTypes.PANORAMA)"
          >
            {{ caseFilesTypes.PANORAMA.name }}
          </view>
          <view
            :class="{ active: bannerActive === caseFilesTypes.IMAGE.type }"
            v-if="caseFilesTypes.IMAGE.children.length"
            class="op-flex-1 banner-type-item"
            @click="bannerTypeChange(caseFilesTypes.IMAGE)"
          >
            {{ caseFilesTypes.IMAGE.name }}
          </view>
        </view>
        <view class="indicator-num">
          <text class="indicator-num__text">{{ currentNum + 1 }}/{{ caseBannerList.length }}</text>
        </view>
      </view>

      <!-- 案例名称相关 -->
      <view class="container">
        <view class="case-name op-flex op-flex-xy-center op-m-b-lg">
          <view class="op-flex-1" @longpress="$copyText(caseDetail.title, '标题')">{{ caseDetail.title }}</view>
          <view class="op-flex op-flex-y-center" v-if="copyRole">
            <u-button type="primary" shape="circle" size="small" @click="$copyText(caseDetail.id)">复制ID</u-button>
          </view>
        </view>
        <view class="op-case-info-behavior">
          <view class="op-case-info-behavior-item">
            <u-icon
              :label="`浏览 ${handleCount(caseDetail.viewNum)}`"
              labelPos="right"
              labelSize="12rpx"
              labelColor="#333"
              name="eye"
              color="#333"
              size="15"
            ></u-icon>
          </view>
          <view class="op-case-info-behavior-item">
            <u-icon
              :label="`收藏 ${handleCount(caseDetail.collectNum)}`"
              labelPos="right"
              labelSize="12rpx"
              labelColor="#333"
              name="heart"
              color="#333"
              size="15"
              :customStyle="{
                paddingTop: '1rpx'
              }"
            ></u-icon>
          </view>
        </view>
      </view>

      <!-- 拓展信息 -->
      <view class="container" v-if="caseDetail.caseExpands && caseDetail.caseExpands.length">
        <view class="expand-content op-flex op-flex-wrap op-flex-between">
          <template v-for="(item, index) in caseExpands">
            <view :key="index" class="op-flex op-flex-wrap op-nowrap expand-item" v-if="index < 7 && item.value">
              <view class="expand-value">{{ item.name.trim() }}</view>
              <view
                class="expand-name"
                v-if="item.code && (item.code === 'cailiao' || item.code === 'gongyi')"
                @click="showMoreInfo(item.value)"
              >
                {{ item.value.substr(0, 10).trim() }}
                <span style="color: blue" v-if="item.value.length > 11">...</span>
              </view>
              <view class="expand-name op-nowrap" v-else>
                {{ item.value.trim() }}
              </view>
            </view>
          </template>
        </view>
      </view>

      <view class="container" v-if="options.businessType !== 'TEMPLATE_CASE' && (caseDetail.description || caseDetail.remark)">
        <!-- 案例介绍  -->
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">案例介绍</span>
          </view>
          <u-line color="#dfdfdf" />
          <view class="part-desc" @longpress="$copyText(caseDetail.description || caseDetail.remark, '案例介绍')">
            {{ caseDetail.description || caseDetail.remark }}
          </view>
        </view>
      </view>

      <!-- 户型图 -->
      <view class="container" v-if="caseDetail.houseTypeImages && caseDetail.houseTypeImages.length">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">户型图</span>
          </view>
          <u-line color="#dfdfdf" />
          <view class="case-space-image" v-for="(imageItem, imageIndex) in caseDetail.houseTypeImages" :key="imageIndex">
            <sl-image-custom
              width="100%"
              :src="handlePath(imageItem.path || imageItem.url)"
              mode="widthFix"
              radius="8rpx"
              :previewImages="casePreviewImg"
              :isPreview="true"
              :watermark="true"
              :watermarkImage="mpCodeUrl"
            ></sl-image-custom>
          </view>
        </view>
      </view>

      <!-- 案例空间 -->
      <view class="container" v-if="caseSpacesIsShow">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">{{ options.businessType === 'TEMPLATE_CASE' ? '案例详情' : '详情介绍' }}</span>
          </view>
          <u-line color="#dfdfdf" />
          <view class="">
            <template v-for="spaceItem in caseSpacesList">
              <view :key="spaceItem.name" v-if="spaceItem.types.IMAGE.children.length">
                <view class="case-space-name">{{ spaceItem.name.split('_').pop() }}</view>
                <view class="case-space-image" v-for="(imageItem, imageIndex) in spaceItem.types.IMAGE.children" :key="imageIndex">
                  <sl-image-custom
                    width="100%"
                    :src="handlePath(imageItem.url)"
                    mode="widthFix"
                    radius="8rpx"
                    :previewImages="casePreviewImg"
                    :isPreview="true"
                    :watermark="true"
                    :watermarkImage="mpCodeUrl"
                  ></sl-image-custom>
                </view>
              </view>
            </template>
          </view>
        </view>
      </view>

      <!-- 户型图 -->
      <view class="container" v-if="caseDetail.realImages && caseDetail.realImages.length">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">实景图</span>
          </view>
          <u-line color="#dfdfdf" />
          <view class="case-space-image" v-for="(imageItem, imageIndex) in caseDetail.realImages" :key="imageIndex">
            <sl-image-custom
              width="100%"
              :src="handlePath(imageItem.path || imageItem.url)"
              mode="widthFix"
              radius="8rpx"
              :previewImages="casePreviewImg"
              :isPreview="true"
              :watermark="true"
              :watermarkImage="mpCodeUrl"
            ></sl-image-custom>
          </view>
        </view>
      </view>

      <!-- 工艺介绍 -->
      <view class="container" v-if="caseDetail.craftCaseTagGroups && caseDetail.craftCaseTagGroups.length">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">工艺介绍</span>
          </view>
          <u-line color="#dfdfdf" />
          <view class="part-craft">
            <view
              class="part-craft-item op-flex-xy-center"
              v-for="(groupItem, groupIndex) in caseDetail.craftCaseTagGroups"
              :key="groupIndex"
            >
              <view class="part-craft-item-label">{{ groupItem.groupName }}:</view>
              <view class="part-craft-item-value">
                <view class="part-craft-item-value-sub" v-for="caseTagsItem in groupItem.caseTags" :key="caseTagsItem.code">
                  <!-- 工艺详情目前数据缺少 暂时屏蔽点击跳转 -->
                  <!-- @click.stop="toTechnique(caseTagsItem)" -->
                  {{ caseTagsItem.name }}
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 相关标签 -->
      <view class="container" v-if="relevantTagsSplice.length && options.biType !== 'template-case'">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">相关标签</span>
          </view>
          <u-line color="#dfdfdf" />
          <view class="part-label op-flex-xy-center op-flex-wrap op-flex-between">
            <view class="part-label-item" v-for="item in relevantTagsSplice" :key="item.name">
              <view class="part-label-item-text">{{ item.name }}</view>
            </view>
            <!-- 用来占位的 -->
            <view class="part-label-item" v-for="otherItem in relevantTagsSplice.length % 4" :key="otherItem"></view>
          </view>
          <view
            class="part-more op-flex-x-center"
            @click="
              biCollectFn()
              relevantTagsMore = true
            "
            v-if="!relevantTagsMore && relevantTagsAll.length > 12"
          >
            <u-icon
              label="查看更多标签"
              labelPos="left"
              labelSize="12rpx"
              labelColor="#435c9f"
              name="arrow-right"
              color="#435c9f"
              size="12"
            ></u-icon>
          </view>
        </view>
      </view>

      <!-- 猜你喜欢 -->
      <!-- <view class="container" v-if="relatedCaseList.length && isInset !== 'yes'" style="padding: 0">
        <view class="part">
          <view class="part-title">
            <text class="part-title-text">{{ caseExist ? '猜你喜欢' : '内容已下架，猜你喜欢' }}</text>
          </view>
          <u-line color="#dfdfdf" />
          <view class="part-label op-flex-xy-center op-flex-wrap op-flex-between" v-if="relatedCaseList.length">
            <template v-for="(item, index) in relatedCaseList">
              <view :key="index" style="width: calc(50% - 6rpx)">
                <CaseItem :item="item" source="relatedDetail" :isInset="isInset" :landscape="true"></CaseItem>
              </view>
            </template>
          </view>
        </view>
      </view> -->
    </scroll-view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { Toast } from '@/utils/dialog'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import { btnCollector, removeURLParameter, judgeRole, handleCount } from '@/utils/tools'
import env from '@/utils/env'
import {
  isExistHeader,
  objectToStyle,
  handlePath,
  hideHeader,
  hideHeaderBackBtn,
  isString,
  objectToQuery,
  getQrCodeCreate
} from '@/utils/tools'
import { IMAGE_SUFFIX, VIDEO_SUFFIX, BEHAVIOR_REQUIRE_CASE_DETAIL } from '@/utils/_var'

// import CaseItem from '@/components/business/case-scroll-list/item.vue'

const types = {
  IMAGE: { name: '图片', type: 'IMAGE', children: [] },
  LOCAL_PIC_IMAGE: { name: '图片', type: 'LOCAL_PIC_IMAGE', children: [] },
  VIDEO: { name: '视频', type: 'VIDEO', children: [] },
  PANORAMA: { name: '720', type: 'PANORAMA', children: [] }
}

export default {
  // components: { CaseItem },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      options: null,
      isBack: 'yes', // 是否显示返回按钮 默认显示
      hideHead: null, // 是否隐藏导航栏 默认显示 yes
      isInset: null, // 是否外部引入 当前页面主要用于快速设计引入判断
      currentNum: 0,
      // 轮播默认激活项
      bannerActive: 'IMAGE',
      tabScrollAttr: [],
      // 案例ID
      caseId: null,
      aiDesignId: null,
      // 案例详情数据
      caseDetail: null,
      // 案例空间渲染图
      caseSpacesList: [],
      // 案例轮播类型[图片、视频、720]
      caseFilesTypes: {
        VIDEO: { name: '视频', type: 'VIDEO', children: [] },
        PANORAMA: { name: '720', type: 'PANORAMA', children: [] },
        IMAGE: { name: '图片', type: 'IMAGE', children: [] }
      },
      // 用户行为状态
      behaviorStatus: {
        // 点赞
        PRAISE: false,
        // 收藏
        COLLECT: false,
        // 标记客户喜欢
        'CUSTOMER-FAVORITE': false
      },
      shareFooterList: ['CUSTOMER-FAVORITE', 'COLLECT'],
      timer: null,
      headerEle: null, // 是否存在header h5
      relevantTags: [], // 相关标签
      relevantTagsLocal: [], // 相关标签(本地案例：工艺/材料编码)
      relevantTagsMore: false, // 查看更多相关标签
      // relatedCaseList: [], // 猜你喜欢
      previewImages: [], // 图片预览Lists
      casePreviewImg: [], // 案例图片预览Lists
      hasChugui: false, // 相关标签中是否包含橱柜
      caseExist: true, // 案例是否存在 默认存在
      mpCodeUrl: '' // 小程序二维码
    }
  },
  computed: {
    ...mapGetters(['favoriteJustAdded']),
    copyRole() {
      return judgeRole('SALE-TOOL-GROUP-COPY')
    },
    caseFiles() {
      // 案例类型 DESIGN_CASE:集团案例, TEMPLATE_CASE:总部展厅, LOCAL_CASE:案例, KN_CASE:灵感案例

      // 集团案例筛选
      // RENDERING_PIC：渲染图; --来源caxa本地上传，不过滤
      // VIDEO：视频;--不过滤
      // WHOLE_THUMBNAIL 整体缩略图;--目前太杂乱，先过滤
      // SPLIT_FILE拆单文件;--过滤
      // PANORAMA 全景图720;-- 过滤 后端已处理返回
      // LOCAL_PIC本地图片 不过滤
      const caseType = this.caseDetail?.type || this.options?.businessType
      let filters = []
      if (caseType === 'DESIGN_CASE' || caseType === 'TEMPLATE_CASE') {
        filters = ['RENDERING_PIC', 'VIDEO', 'LOCAL_PIC', 'LOCAL_RENDERING_PIC', 'LOCAL_REAL_PIC']
      } else if (caseType === 'LOCAL_CASE') {
        filters = ['kn_local_case']
      } else if (caseType === 'KN_CASE') {
        filters = ['kn_case']
      }
      return filters
    },
    // 当前案例轮播数据[VR、图片、视频]
    caseBannerList() {
      const video = []
      const panorama = []
      const image = []
      Object.keys(this.caseFilesTypes).forEach((item) => {
        this.caseFilesTypes[item].children.forEach((items) => {
          if (item === 'VIDEO') {
            video.push({
              type: this.caseFilesTypes[item].type,
              url: items.url,
              sort: items.sort
            })
          }
          // if (item === 'PANORAMA') {
          //   panorama.push({
          //     type: this.caseFilesTypes[item].type,
          //     url: items.url
          //   })
          // }
          if (item === 'IMAGE') {
            image.push({
              type: this.caseFilesTypes[item].type,
              url: items.url,
              sort: items.sort
            })
          }
        })
      })
      if (panorama.length) {
        // eslint-disable-next-line vue/no-side-effects-in-computed-properties
        this.bannerActive = 'PANORAMA'
      }
      if (video.length) {
        // eslint-disable-next-line vue/no-side-effects-in-computed-properties
        this.bannerActive = 'VIDEO'
      }
      video &&
        video.sort((a, b) => {
          return a.sort - b.sort
        })
      image &&
        image.sort((a, b) => {
          return a.sort - b.sort
        })
      return [...video, ...panorama, ...image]
    },
    casePreviewBannerList() {
      const list = []
      Object.keys(this.caseFilesTypes).forEach((item) => {
        this.caseFilesTypes[item].children.forEach((items) => {
          if (item !== 'PANORAMA') {
            list.push({
              type: this.caseFilesTypes[item].type,
              url: items.url
            })
          }
        })
      })
      return list
    },
    // 是否展示轮播指示器 存在两种数据类型时才展示
    isShowBannerItem() {
      const image = +!!this.caseFilesTypes.IMAGE.children.length
      const video = +!!this.caseFilesTypes.VIDEO.children.length
      const panorama = +!!this.caseFilesTypes.PANORAMA.children.length
      return image + video + panorama >= 2
    },
    // 720全景图地址
    url720() {
      let url720 = this.caseDetail?.panoramaUrl || ''
      if (url720.includes('yun.kujiale.com')) {
        url720 = url720.replace('yun.kujiale.com', 'pano292.p.kujiale.com')
      } else if (url720.includes('www.kujiale.com')) {
        url720 = url720.replace('www.kujiale.com', 'pano292.p.kujiale.com')
      } else if (url720.includes('kujiale.com') && !url720.includes('pano292')) {
        url720 = url720.replace('kujiale.com', 'pano292.p.kujiale.com')
      }
      return url720
    },
    // 拓展信息
    caseExpands() {
      const caseExpands = this.caseDetail?.caseExpands || []
      const craftTagTypes = this.caseDetail?.craftTagTypes || []
      let caseExpandsInfo = null
      if ((this.options?.businessType === 'TEMPLATE_CASE' || this.options?.businessType === 'DESIGN_CASE') && this.hasChugui) {
        //风格、材质、面积、布局、工艺
        caseExpandsInfo = {
          style: { name: '风格', value: '' },
          cailiao: { name: '材质', value: '', code: 'cailiao' },
          area: { name: '面积', value: '' },
          layout: { name: '布局', value: '' },
          gongyi: { name: '工艺', value: '', code: 'gongyi' }
        }
      } else {
        caseExpandsInfo = {
          cellName: { name: '楼盘', value: '' },
          houseType: { name: '户型', value: '' },
          style: { name: '风格', value: '' },
          area: { name: '面积', value: '' }
        }
        if (this.options?.businessType === 'TEMPLATE_CASE' || this.options?.businessType === 'DESIGN_CASE') {
          caseExpandsInfo.gongyi = { name: '工艺', value: '', code: 'gongyi' }
          caseExpandsInfo.cailiao = { name: '材质', value: '', code: 'cailiao' }
        }
      }
      caseExpands.forEach((item) => {
        const code = item.code
        if (caseExpandsInfo[code] && !caseExpandsInfo[code].value) {
          caseExpandsInfo[code].value = item.value
        }
      })
      craftTagTypes.forEach((item) => {
        const code = item.code
        if (caseExpandsInfo[code] && !caseExpandsInfo[code].value) {
          caseExpandsInfo[code].value = item.tags
            .map((e) => e.name)
            .toString()
            .replace(/,/g, '、')
        }
      })
      return Object.keys(caseExpandsInfo).reduce((prev, next) => {
        const item = caseExpandsInfo[next]
        prev.push({ ...item, value: item.value || '' })
        return prev
      }, [])
    },
    // 页面高度
    windowHeight() {
      let windowHeight = 0
      uni.getSystemInfo({
        success: (res) => {
          windowHeight = res.windowHeight
        }
      })
      return windowHeight
    },
    // 轮播图高度
    swiperHeight() {
      let windowWidth = 0
      uni.getSystemInfo({
        success: (res) => {
          windowWidth = res.windowWidth
        }
      })
      return windowWidth * 0.75
    },
    headIsExist() {
      let header = false
      /* #ifdef H5 */
      header = isExistHeader()
      /* #endif */
      return header
    },
    headerHeight() {
      return this.headIsExist ? 44 : 0
    },
    scrollViewStype() {
      return objectToStyle({
        height: `calc(100vh - ${this.headerHeight}px)`,
        position: 'relative',
        padding: '16rpx',
        boxSizing: 'border-box'
      })
    },
    relevantTagsAll() {
      return [].concat(this.relevantTagsLocal, this.relevantTags)
    },
    // 相关标签切割处理
    relevantTagsSplice() {
      const length = this.relevantTagsMore ? this.relevantTagsAll.length : 12
      const relevantTags = this.$deepClone(this.relevantTagsAll)
      return relevantTags.splice(0, length)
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
    // 分享带的参数。
    shareData() {
      // 【欧铂丽ihome小程序对接欧铂丽案例详情跳转】https://www.tapd.cn/23181131/prong/stories/view/1123181131001140702
      // isOboli 是否欧铂丽模块
      return {
        shareType: 'case',
        businessType: this.options?.businessType,
        caseId: this.caseId,
        title: this.caseDetail?.title,
        image: this.caseDetail?.coverImg && this.handlePath(this.caseDetail?.coverImg),
        isOboli: this.isOboli
      }
    },
    isOboli() {
      if (this.brandTag.includes('brand_oppein')) {
        return null
      }
      return this.brandTag.includes('brand_oboli') ? 'yes' : null
    },
    // 图片预览需要 当前案例下所有的图片集合
    fullPreviewImages() {
      return this.previewImages.map((item) => {
        if (isString(item)) {
          return item
        }
        return removeURLParameter(this.handlePath(item.url || item.src))
      })
    },
    // 判断案例空间是否都存在图片
    caseSpacesIsShow() {
      return (this.caseSpacesList || []).reduce((prev, next) => {
        if (next.types.IMAGE.children.length) {
          prev = true
        }
        return prev
      }, false)
    }
  },
  methods: {
    handleCount,
    biCollectFn() {
      btnCollector(`sale-tool-${this.options.biType}-detail-click`)
    },
    handlePath(path, size = 1024) {
      let pro = false
      if (this.options.businessType === 'DESIGN_CASE' || this.options.businessType === 'TEMPLATE_CASE') {
        pro = true
      }
      return handlePath(path, size, pro)
    },
    behaviorRequire() {
      this.$storage.setItem(BEHAVIOR_REQUIRE_CASE_DETAIL, this.caseDetail)
      this.$jumpTo({ name: 'local-case-edit', params: { fromApplication: 'requireBtn' } })
    },
    // 获取案例详情数据
    async getDetail() {
      try {
        const { status, data, message } = await this.$http('case/getCaseDetailV2', { caseId: this.caseId }, { loading: '获取案例中' })
        if (!status) {
          Toast(message || '详情获取失败')
          return
        }
        this.caseDetail = data
        this.caseExist = !!data?.exist
        // 设置案例详情标题
        if (this.caseDetail?.title) {
          uni.setNavigationBarTitle({
            title: this.caseDetail.title
          })
        }
        this.bannerInit()
        this.caseSpaceInit()
        this.behaviorStatus.COLLECT = !!this.caseDetail.hasCollected
        this.behaviorStatus.PRAISE = !!this.caseDetail.hasPraised
        this.behaviorStatus['CUSTOMER-FAVORITE'] = this.favoriteJustAdded.some((x) => x.caseId === this.caseDetail.id)

        if (data.type === 'LOCAL_CASE') {
          this.relevantTagsLocal = Array.prototype.concat.apply(
            [],
            data.tagTypes.filter((x) => x.code === 'gongyi' || x.code === 'cailiao').map((x) => x.tags)
          )
        }
      } catch (error) {
        console.error('getDetail', error)
      }
    },
    bannerInit() {
      // 【【案例详情页】案例轮播图展示优化的需求】https://www.tapd.cn/23181131/prong/stories/view/1123181131001141149
      const files = this.caseDetail.caseFiles || []
      const list = files.filter((x) => x.businessType === 'ROTATION_PIC')
      if (!list.length) {
        return false
      }
      list.forEach((x) => {
        const fileSuffix = x?.url ? removeURLParameter(x.url) : x.name
        const type = fileSuffix.split('.').pop().toLocaleUpperCase()
        if (IMAGE_SUFFIX.includes(type)) {
          this.caseFilesTypes.IMAGE.children.push(x)
        } else if (VIDEO_SUFFIX.includes(type)) {
          this.caseFilesTypes.VIDEO.children.push(x)
        }
      })
      // if (this.caseDetail?.panoramaUrl) {
      //   const imageList = this.caseFilesTypes.IMAGE.children
      //   if (imageList.length) {
      //     // 案例可能没有图片
      //     const PANORAMA = imageList.find((x) => x.defaultDisplay === 1)
      //     // 取默认标记图片作为720的封面，若无 取第一张。
      //     this.caseFilesTypes.PANORAMA.children = [{ url: (PANORAMA || imageList[0]).url }]
      //   }
      // }
      return true
    },
    caseSpaceInit() {
      // 分类处理
      // filterTypes 根据哪些数据过滤
      const filterCaseSpaces = (list = [], filterTypes = []) => {
        return list.reduce((prev, next) => {
          const fileSuffix = next?.url ? removeURLParameter(next.url) : next.name
          const type = fileSuffix.split('.').pop().toLocaleUpperCase()
          if (filterTypes.includes(next.businessType)) {
            if (IMAGE_SUFFIX.includes(type)) {
              prev.IMAGE.children.push(next)
            } else if (VIDEO_SUFFIX.includes(type)) {
              prev.VIDEO.children.push(next)
            }
          }
          return prev
        }, this.$deepClone(types))
      }
      console.log('this.caseDetail?.caseSpaces', this.caseDetail?.caseSpaces)
      const data = this.$deepClone(this.caseDetail?.caseSpaces || []).reduce((prev, next) => {
        const caseFiles = next?.caseFiles || []
        prev.push({
          ...next,
          name: next.name.replace('自定义_', ''),
          types: filterCaseSpaces(caseFiles, this.caseFiles)
        })
        return prev
      }, [])
      // 案例空间渲染图
      this.caseSpacesList = data.map((item) => {
        item.types.IMAGE.children &&
          item.types.IMAGE.children.length &&
          item.types.IMAGE.children.sort((a, b) => {
            return a.sort - b.sort
          })
        return item
      })
      // 当前案例下预览图片全部数据
      this.casePreviewImg = []
      this.casePreviewImg.push(...this.caseDetail.houseTypeImages)
      this.caseSpacesList.forEach((item) => {
        this.casePreviewImg.push(...item.types.IMAGE.children)
      })
      this.casePreviewImg.push(...this.caseDetail.realImages)
      const videoUrl = this.caseDetail?.video?.url
      if (videoUrl) {
        this.caseFilesTypes.VIDEO.children.push(this.caseDetail.video)
      }
      if (!this.caseFilesTypes.VIDEO.children.length) {
        data.forEach((x) => {
          this.caseFilesTypes.VIDEO.children.push(...this.$deepClone(x.types.VIDEO.children).splice(0, 2))
        })
      }
      if (!this.caseFilesTypes.IMAGE.children.length) {
        data.forEach((x) => {
          this.caseFilesTypes.IMAGE.children.push(...this.$deepClone(x.types.IMAGE.children).splice(0, 2))
        })
      }
      // 720展示逻辑 默认展示封面图 点击跳转720全景图页面
      // if (this.caseDetail?.panoramaUrl && !this.caseFilesTypes.PANORAMA.children.length) {
      //   // prev.PANORAMA.children = [{ url: this.caseDetail.coverImg }]
      //   // 取图片第一张/空间有可能为空。
      //   const imageList = Array.prototype.concat.apply(
      //     [],
      //     this.caseSpacesList.map((x) => x.types.IMAGE.children)
      //   )
      //   // 案例可能没有图片
      //   if (imageList.length) {
      //     this.caseFilesTypes.PANORAMA.children = [{ url: imageList[0].url }]
      //   }
      // }
    },
    // 获取相关标签数据
    async getDetailTags() {
      try {
        const { status, data, message } = await this.$http('case/getCaseDetailTags', { caseId: this.caseId })
        if (!status) {
          Toast(message)
          return
        }
        const newObj = {}
        // 标签name去重
        this.relevantTags = (data || []).reduce((prev, next) => {
          newObj[next.name] ? '' : (newObj[next.name] = prev.push(next))
          if (next.code.indexOf('chugui') > -1) {
            this.hasChugui = true
          }
          return prev
        }, [])
      } catch (error) {
        console.error('getDetailTags', error)
      }
    },
    swiperChange(e) {
      this.currentNum = e.detail.current
      this.bannerActive = this.caseBannerList[this.currentNum]['type']
    },
    // 选择当前空间
    bannerTypeChange(item) {
      this.biCollectFn()
      this.caseBannerList.some((items, indexs) => {
        if (item.type === items.type) {
          this.currentNum = indexs
          this.bannerActive = item.type
          return true
        }
        return false
      })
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
      }
    },
    showMoreInfo(val) {
      uni.showModal({
        title: '',
        content: val,
        showCancel: false,
        success: (res) => {
          if (res) {
            return
          }
        }
      })
    },
    // 跳转到720全景图
    to720Page() {
      if (!this.url720) {
        Toast('当前案例没有720全景图～')
        return
      }
      let url720 = this.url720 + (this.url720.includes('?') ? '&' : '?') + `from=oppein&marketClassify=${this.isOboli ? 'ouboli' : ''}`
      if (url720.includes('jiajutech.com')) {
        url720 = url720 + '&hideDesigner=1'
      }
      // 未上架的本地案例 || 第三方嵌入的案例详情页：不跳转到720分享中间页
      if ((this.caseDetail?.type === 'LOCAL_CASE' && this.caseDetail?.upShelf !== 'ONLINE') || this.isInset) {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(url720),
            showHeader: 'yes',
            title: this.caseDetail?.name || '案例',
            opCollectId: 'sale-tool-page-h5-720quanjingtu',
            marketClassify: this.isOboli ? 'ouboli' : ''
          }
        })
        return // this.$Toast('未上架的本地案例禁止进行分享操作')
      }
      const h5params = objectToQuery({
        fromApplication: 'sale-tool',
        pageUrl: encodeURIComponent(url720),
        marketClassify: this.isOboli ? 'ouboli' : ''
      })
      const tmp = `${env.aiUrl}/public/#/pages/public/720?${h5params}`
      const page = encodeURIComponent(tmp)
      this.$jumpTo({
        name: 'case-h5-720',
        params: {
          page,
          showHeader: 'yes',
          title: this.caseDetail?.title || '案例',
          opCollectId: 'sale-tool-page-h5-720quanjingtu',
          marketClassify: this.isOboli ? 'ouboli' : ''
        }
      })
      return
    },
    // 跳转到图片下载
    toDownload() {
      const urlArr = []
      if (this.caseDetail.panoramaUrl) {
        urlArr.push(this.caseDetail.coverImg)
      }
      // 户型图
      this.caseDetail.houseTypeImages &&
        this.caseDetail.houseTypeImages.length &&
        this.caseDetail.houseTypeImages.forEach((item) => {
          item.url && urlArr.push(item.url)
        })
      // 实景图
      this.caseDetail.realImages &&
        this.caseDetail.realImages.length &&
        this.caseDetail.realImages.forEach((item) => {
          item.url && urlArr.push(item.url)
        })
      // 案例空间
      this.caseSpacesList.forEach((spaceItem) => {
        spaceItem.types.IMAGE.children.forEach((imageItem) => {
          imageItem.url && urlArr.push(imageItem.url)
        })
      })
      // 视频
      if (this.caseDetail.video && this.caseDetail.video.url) {
        urlArr.push(this.caseDetail.video.url)
      }
      this.$storage.setItem('downloadIV', [...new Set(urlArr)])
      this.$storage.setItem('downloadIVMpCodeUrl', this.mpCodeUrl)
      this.$jumpTo({
        name: 'download-image-video',
        params: {
          biType: this.options.biType,
          businessType: this.options?.businessType || this.caseDetail?.type,
          marketClassify: this.isOboli ? 'ouboli' : ''
        }
      })
    },
    // 初始化小程序二维码
    async initMpCodeUrl() {
      const qrcodeRes = await getQrCodeCreate(this.shareData)
      if (qrcodeRes.qrcodeUrl) {
        this.mpCodeUrl = qrcodeRes.qrcodeUrl
      }
    }
  },
  async onLoad(query) {
    this.options = query
    this.caseId = query.caseId
    this.isBack = query.isBack || 'yes'
    this.isInset = query.isInset
    this.hideHead = query.hideHead

    if (this.isBack === 'no') {
      hideHeaderBackBtn()
    }
    if (this.hideHead === 'yes') {
      hideHeader()
    }

    this.caseDetail = null
    await this.getDetail()
    await this.initMpCodeUrl()

    if (!this.caseDetail) {
      return
    }

    const { aiDesignId, caseSpaces } = this.caseDetail
    this.aiDesignId = aiDesignId || caseSpaces.reduce((pre, sp) => pre || sp.aiDesignId, null)

    await this.getDetailTags()
    // this.getRelatedCaseList()
  },
  onUnload() {
    this.$jumpTo({ name: 'empty-page' })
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
.sale-tool-info {
  padd .indicator {
    @include flex(row);
    justify-content: center;

    &__dot {
      height: 6px;
      width: 6px;
      border-radius: 100px;
      background-color: rgba(255, 255, 255, 0.35);
      margin: 0 5px;
      transition: background-color 0.3s;

      &--active {
        background-color: #ffffff;
      }
    }
  }

  .indicator-num {
    position: absolute;
    right: 20rpx;
    bottom: 20rpx;
    padding: 2px 0;
    background-color: rgba(0, 0, 0, 0.35);
    border-radius: 100px;
    width: 35px;
    @include flex;
    justify-content: center;

    &__text {
      color: #ffffff;
      font-size: 12px;
    }
  }
  .container {
    background: #f1f3f5;
    padding: 0 0 24rpx;
  }
  .sticky-container {
    background-color: #ffffff;
    padding-bottom: 12rpx;
    margin-bottom: 24rpx;
    z-index: 10;
    &.fixed {
      position: fixed;
      left: 0;
      right: 0;
    }
  }
  .case-name {
    font-size: 20rpx;
    font-weight: 600;
    margin: 16rpx 0;
    padding: 0 24rpx;
  }
  .case-user-info {
    &-avatar {
      width: 32rpx;
      height: 32rpx;
    }
    &-name,
    &-market {
      display: inline-block;
      font-size: 24rpx;
      font-weight: 400;
      height: 32rpx;
      line-height: 32rpx;
      vertical-align: top;
    }
    &-name {
      color: #8b572a;
      height: 32rpx;
      margin-left: 12rpx;
    }
    &-market {
      color: #666666;
      margin-left: 16rpx;
    }
  }
  .case-space-name {
    font-size: 16rpx;
    font-weight: 600;
    padding: 10rpx 0;
    text-align: center;
  }
  .case-space-image {
    margin-bottom: 6rpx;
    image {
      border-radius: 10rpx;
    }
  }
  // 拓展信息
  .expand-content {
    background-color: #fff;
    padding: 0 12rpx 12rpx;
    border-radius: 12rpx;
  }
  .expand-item {
    width: 50%;
    margin-top: 12rpx;
  }
  .expand-value {
    width: 100rpx;
    font-size: 14rpx;
    font-weight: 400;
    color: #999;
  }
  .expand-name {
    width: calc(95% - 100rpx);
    font-size: 14rpx;
    font-weight: 400;
    color: #333;
  }
  .op-case-info-behavior {
    display: flex;
    font-size: 24rpx;
    font-weight: 400;
    color: #333333;
    margin-top: 10rpx;
    padding: 0 24rpx;
    &-item {
      min-width: 150rpx;
      margin-right: 10rpx;
      /deep/ .u-icon {
        margin-right: 8rpx;
      }
    }
  }
  .banner {
    position: relative;
    &-panorama {
      &-content {
        width: 150rpx;
        height: 150rpx;
        background-color: rgba($color: #000, $alpha: 0.5);
        border-radius: 6rpx;
        padding: 12rpx;
        opacity: 0.8;
      }
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      margin: auto;
    }
    &-empty {
      height: 265px;
      background-color: #f1f3f5;
    }
    &-type {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: 20rpx;
      background: rgba($color: #e2e8ff, $alpha: 0.5);
      text-align: center;
      line-height: 42rpx;
      border-radius: 42rpx;
      .banner-type-item {
        width: 100rpx;
        font-size: 24rpx;
        font-weight: 400;
        &.active {
          color: #fff;
          background: #4367ff;
          border-radius: 42rpx;
        }
      }
    }
  }
  .area-swiper {
    height: 140rpx;
    padding: 10rpx 0;
    /deep/ .uni-swiper-dots {
      top: 30rpx;
    }
    /deep/ .uni-swiper-dot {
      height: 6rpx;
      width: 24rpx;
      border-radius: 6rpx;
      margin-right: 4rpx;
      &-active {
        color: #4367ff;
        background-color: #4367ff;
      }
    }
  }
  .area-list {
    width: 100%;
    &-item {
      width: 25%;
      height: 120rpx;
      margin-right: 10rpx;
      overflow: hidden;
      box-sizing: border-box;
      &.active {
        border: 1rpx solid #4367ff;
      }
      &:last-child {
        margin-right: 0;
      }
      img {
        display: block;
        max-width: 100%;
        max-height: 100%;
      }
    }
  }
  .part {
    padding: 10rpx;
    border-radius: 12rpx;
    background: #fff;
    line-height: 1.5;
    &-title {
      text-align: center;
      padding-bottom: 10rpx;
      position: relative;
      &-text {
        font-size: 20rpx;
        position: relative;
        z-index: 2;
        &::after {
          content: '';
          background-color: #ffe3be;
          width: 100%;
          height: 12rpx;
          position: absolute;
          bottom: 8rpx;
          left: 0;
          right: 0;
          z-index: -1;
        }
      }
      &-more {
        display: flex;
        align-items: center;
        position: absolute;
        right: 0;
        top: 10rpx;
        font-size: 28rpx;
        font-weight: 400;
        color: #666;
      }
    }
    &-desc {
      padding: 12rpx 0;
      color: #333;
      font-size: 18rpx;
      font-weight: 400;
    }
    &-other {
      padding-top: 12rpx;
      &-item {
        width: 100%;
        padding-right: 12rpx !important;
        padding-bottom: 50rpx !important;
        &:nth-child(2n) {
          padding-right: 0 !important;
          padding-left: 12rpx !important;
        }
      }
      &-title {
        padding-top: 18rpx;
      }
    }
    &-craft {
      padding-top: 12rpx;
      &-item {
        &-label {
          margin-right: 12rpx;
        }
        &-value {
          flex: 1;
          flex-grow: 1;
          &-sub {
            display: inline-block;
            margin: 8rpx;
            padding: 6rpx 12rpx;
            border-radius: 8rpx;
            font-size: 14rpx;
            font-weight: 400;
            background: #e2e8ff;
            color: #4367ff;
          }
        }
      }
    }
    &-more {
      padding-top: 24rpx;
      text-align: center;
      color: #999999;
      font-weight: 400;
      font-size: 24rpx;
      /deep/ .u-icon {
        margin-left: 10rpx;
      }
    }
    &-label {
      padding-top: 12rpx;
      &-item {
        width: calc(25% - 12rpx);
        box-sizing: border-box;
        &-text {
          font-size: 14rpx;
          padding: 6rpx 8rpx;
          box-sizing: border-box;
          margin: 6rpx 0;
          font-weight: 400;
          color: #666;
          vertical-align: middle;
          background-color: #f1f3f5;
          border-radius: 8rpx;
          white-space: nowrap;
          text-overflow: ellipsis;
          overflow: hidden;
          text-align: center;
        }
      }
    }
    img {
      width: 100%;
    }
  }
  &-foot {
    background-color: #fff;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    padding-left: 24rpx;
    padding-right: 24rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 24rpx;
    color: #333333;
    white-space: nowrap;
    z-index: 3;
    &-menu {
      width: 33.33%;
      text-align: center;
      padding: 36rpx 0;
      &.active {
        /deep/ .u-icon__icon {
          color: #4367ff;
          font-size: 24rpx;
          margin-right: 10rpx;
        }
      }
    }
    /deep/ .u-icon__icon {
      color: #444444;
      font-size: 24rpx;
      margin-right: 10rpx;
    }
  }
  .full-view-btn {
    position: fixed;
    right: $uni-spacing-row-lg;
    bottom: 250rpx;

    .icon-panel {
      position: absolute;
      width: 100rpx;
      height: 100rpx;
      right: 0;
      bottom: 0;
      border-radius: 100%;
      background-color: #4378ff;
      color: #ffffff;
      font-size: 16rpx;
      line-height: 22rpx;
      transition: all 0.2s;
    }
  }
}
</style>
