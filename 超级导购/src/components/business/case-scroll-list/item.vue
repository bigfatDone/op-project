<template>
  <view>
    <view class="op-case-item" :style="itemStyle" :class="[type, { selected }]" v-if="item">
      <view class="u-flex" @click="handleToDetail(item)">
        <view class="op-case-item-head op-flex-1">
          <view class="op-case-item-image">
            <!-- 是否选择模式 -->
            <view v-if="item.selectMode" class="my-checkbox" :style="{ background: selected ? '#4378ff' : '#00000080' }">
              <u-icon name="checkbox-mark" color="#fff" v-if="selected"></u-icon>
            </view>
            <!-- 封面图 -->
            <sl-image-custom
              v-if="!isError && coverImageUrl"
              width="100%"
              :height="coverImageHeight"
              :mode="coverImageMode"
              :src="coverImageUrl"
              @error="isError = true"
            ></sl-image-custom>
            <!-- 没有封面图 -->
            <view v-else style="width: 100%">
              <u-icon :name="noPicture" width="100%" height="260rpx"></u-icon>
            </view>
            <!-- 图标展示 -->
            <view style="position: absolute; top: 16rpx; right: 0; display: flex; align-items: center; justify-content: flex-end">
              <!-- 是否AI设计 -->
              <view class="op-case-item-icon" v-if="item.hasAiDesign">
                <sl-icon name="AI" color="#fff" size="14"></sl-icon>
              </view>
              <!-- 是否全景 -->
              <view class="op-case-item-icon" v-if="item.panorama || item.hasPanorama">
                <sl-icon name="a-720quanjing" color="#fff" size="12"></sl-icon>
              </view>
              <!-- 是否AI出图片 -->
              <view class="op-case-item-icon" style="z-index: 9" @click.stop="onAiDrawing(coverImageUrl)" v-if="showAiDrawing(item)">
                <sl-icon :name="aiIcon" color="#fff" size="12"></sl-icon>
              </view>
              <!-- 是否AI出图片-产品换搭 -->
              <view class="op-case-item-icon" style="z-index: 9" @click.stop="onAiDrawingProduct(item)" v-if="showAiDrawingProduct(item)">
                <sl-icon :name="aiIcon" color="#fff" size="12"></sl-icon>
              </view>
            </view>
            <!-- 案例标识 -->
            <view class="op-case-item-status-bar">
              <!-- 本地案例：自己创建的 -->
              <view class="op-case-item-status" v-if="item.businessType === 'LOCAL_CASE' && item.scope === 'self'">
                {{ auditStatusShow() }}
              </view>
              <!-- 本地案例：其他人创建的 -->
              <view
                class="op-case-item-status"
                v-if="item.businessType === 'LOCAL_CASE' && item.scope !== 'self' && item.activityId && !activityCase"
              >
                {{ item.auditStatusName }}
              </view>
            </view>
            <!-- 浏览量 -->
            <view class="op-case-item-eye" v-if="!['new-content'].includes(pageType)">
              <sl-icon
                :label="handleCount(viewNum)"
                labelPos="right"
                labelSize="20rpx"
                labelColor="#fff"
                name="liulan1"
                color="#fff"
                size="9"
              ></sl-icon>
            </view>
            <!-- 视频 -->
            <view class="op-case-item-video" v-if="item.type === 'VIDEO' || item.type === 'VIDEO_SEARCH'">
              <u-icon name="play-right-fill" color="#fff" size="14"></u-icon>
            </view>
            <!-- 案例投票：活动标签 -->
            <view class="op-case-item-tag">
              <view class="tag" v-if="activityCase">
                <template v-if="imageConfig[item.prizeName]">
                  <view class="tag-bg" style=""></view>
                  <sl-icon :name="imageConfig[item.prizeName]" width="83rpx" height="93rpx"></sl-icon>
                </template>
              </view>
              <view class="tag" v-else-if="item.isHot">
                <view class="tag-bg" style=""></view>
                <sl-icon :name="imageConfig.hotTag" width="64rpx" height="46rpx"></sl-icon>
              </view>
              <view class="tag" v-else-if="item.lastUpdateDt > new Date().getTime() - 24 * 60 * 60 * 1000 * 3">
                <view class="tag-bg" style=""></view>
                <sl-icon :name="imageConfig.newTag" width="64rpx" height="46rpx"></sl-icon>
              </view>
              <view class="tag" v-if="false">
                <view class="tag-bg"></view>
                <sl-icon :name="imageConfig.jingpinTag" width="64rpx" height="46rpx"></sl-icon>
              </view>
            </view>
            <!-- 案例投票：案例 -->
            <view v-if="activityCase && item.localCaseNo" class="rank-tag">{{ item.localCaseNo }}</view>
          </view>
          <view class="op-case-item-info" op-collect-id="op-case-detail">
            <view v-if="activityCase" class="activity-case-title op-nowrap">
              {{ item.title }}
            </view>
            <!--eslint-disable vue/no-v-text-v-html-on-component-->
            <!-- 案例投票：名称 -->
            <view
              v-else
              class="op-case-item-info-name"
              :class="{
                'op-nowrap':
                  ['relatedDetail', 'measuringCase'].includes(source) || ['guileituijian-case', 'hotpackage-product'].includes(pageType)
              }"
              @longpress="$copyText(item.title, '名称')"
              v-html="
                getTextHilightToKeywords(item.title, tokenizerWords, {
                  activeStyle: {
                    fontSize: '24rpx',
                    color: '#000'
                  },
                  inactiveStyle: {
                    fontSize: '24rpx',
                    color: '#4367ff'
                  }
                })
              "
            ></view>
            <!-- 是否显示产品价格 -->
            <view class="op-case-item-info-price" v-if="showProductPrice">
              <span class="op-font-24 op-m-r-10">¥</span>
              <span class="op-font-36">{{ productPrice || '???' }}</span>
            </view>
            <!-- 品牌标签 -->
            <view class="op-m-b-20" v-if="item.brandShowTagNameList && item.brandShowTagNameList.length">
              <scroll-view :scroll-x="true" style="width: 100%; white-space: nowrap">
                <view
                  class="op-case-item-info-brandTag op-m-r-10"
                  v-for="(tag, tagIndex) in handleBrandTag(item.brandShowTagNameList)"
                  :key="tagIndex"
                >
                  {{ tag }}
                </view>
              </scroll-view>
            </view>
            <!-- 视频分类 -->
            <view class="video-category" v-if="item.type === 'VIDEO_SEARCH'">
              {{ item.categoryName }}
            </view>
            <!-- 标签展示 -->
            <div
              class="op-flex op-flex-between"
              v-if="(showTags.left.length || showTags.right.length) && !['guileituijian-case', 'brand-strength'].includes(pageType)"
            >
              <view class="op-case-item-info-tags op-flex-wrap">
                <view
                  v-for="(tag, index) in showTags.left"
                  :key="index"
                  class="op-case-item-info-tag"
                  :class="tag.typeCode"
                  @longpress="$copyText(tag.name, '标签')"
                >
                  {{ tag.name }}
                </view>
              </view>

              <view class="op-case-item-info-tags">
                <view
                  v-for="(tag, index) in showTags.right"
                  :key="index"
                  class="op-case-item-info-tag2"
                  :class="tag.code"
                  @longpress="$copyText(tag.name, '标签')"
                >
                  {{ tag.name }}
                </view>
              </view>
            </div>
            <!-- 子项底部模块 -->
            <view v-if="!['new-content'].includes(pageType) && showCP" class="op-flex-x op-flex-between op-m-t-sm">
              <!-- 收藏数 -->
              <view class="op-case-item-footer-menu">
                <sl-icon
                  :label="handleCount(item.collectNum)"
                  labelSize="26rpx"
                  labelColor="#999"
                  name="shoucang1"
                  color="#999"
                  size="15"
                ></sl-icon>
              </view>
              <!-- 点赞数 -->
              <view class="op-case-item-footer-menu">
                <u-icon
                  :label="handleCount(item.praiseNum)"
                  labelPos="right"
                  labelSize="26rpx"
                  labelColor="#999"
                  name="thumb-up"
                  color="#999"
                  size="15"
                ></u-icon>
              </view>
            </view>
            <!-- 本地案例：编辑模式 -->
            <div v-if="item.businessType === 'LOCAL_CASE' && item.scope === 'self'" class="op-case-item-edit op-flex op-m-t-sm op-p-x-lg">
              <div class="op-flex-1">
                <u-button type="error" size="mini" @click.native.stop="deleteLocalCase">删除</u-button>
              </div>
              <div class="op-flex-1 op-m-l-lg">
                <u-button
                  type="primary"
                  size="mini"
                  @click.native.stop="$jumpTo({ name: 'local-case-edit', params: { id: item.createDataSource || item.id } })"
                >
                  修改
                </u-button>
              </div>
            </div>
            <!-- 案例投票：拓展信息 -->
            <view v-if="activityCase" class="activity">
              <view class="author op-flex-y-center">
                <view class="face">
                  <image :src="handlePath(item.headSculpture, 120)" mode="scaleToFill" />
                </view>
                <view class="op-flex-1 op-nowrap">{{ item.author || '' }}</view>
              </view>
              <view class="address">属地：{{ item.unitOrganization || '' }}</view>
              <view v-if="item.showVote" class="vote">
                <view class="vote-count">
                  票数：
                  <span class="count" :style="item.voteCountStyle || ''">{{ item.voteNum }}</span>
                </view>
                <view v-if="item.votePermission" class="vote-btn" :style="item.voteBtnStyle || ''" @click.native.stop="onVote">投TA票</view>
              </view>
            </view>
          </view>
        </view>
        <slot></slot>
      </view>
    </view>
    <AiDrawingSwitch v-if="showAiDrawing()" ref="AiDrawingSwitchRef" @open="onAiDrawingOpen" @close="onAiDrawingClose" />
  </view>
</template>

<script>
import { handlePath, btnCollector, handleCount, isObject, getTextHilightToKeywords, isJSON } from '@/utils/tools'
import { ACCESS_TOKEN } from '@/utils/_var.js'
import { Confirm } from '@/utils/dialog'
import { toLoginPage } from '@/utils/uniapi.js'
import env from '@/utils/env'
import AiDrawingSwitch from '@/pages-case/components/ai-drawing-switch'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images`
const noPicture = `${imageOssPath}/common/no-picture.png`
const caseImgs = {
  newTag: 'new.png',
  hotTag: 'hot.png',
  jingpinTag: 'jingpin.png',
  一等奖: 'rank1.png',
  二等奖: 'rank2.png',
  三等奖: 'rank3.png',
  优秀奖: 'rank4.png'
}
const imageConfig = Object.keys(caseImgs).reduce((acc, key) => {
  acc[key] = `${imageOssPath}/case/tag/${caseImgs[key]}?x-oss-process=image/resize,w_220`
  return acc
}, {})
export default {
  components: {
    AiDrawingSwitch
  },
  props: {
    index: {
      type: Number,
      default: -1
    },
    // 子项数据
    item: {
      type: Object,
      default: null
    },
    // 样式
    itemStyle: {
      type: String,
      default: null
    },
    // 分词
    tokenizerWords: {
      type: Array,
      default: () => []
    },
    type: {
      type: String,
      default: ''
    },
    // 营销线标识
    marketClassify: {
      type: String,
      default: ''
    },
    // 显示自定义标签组，只有首页显示
    trendTagsShow: {
      type: Boolean,
      default: false
    },
    // 从哪里引入的案例组件
    // 案例详情中的猜你喜欢非瀑布流布局
    // 兼容在案例详情中展示猜你喜欢的处理
    source: {
      type: String,
      default: ''
    },
    // 是否横屏（当前只有案例模块）
    landscape: {
      type: Boolean,
      default: false
    },
    // 图片分辨率
    process: {
      type: [String, Number],
      default: '720'
    },
    // 打开详情的拓展参数
    detailParams: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 页面类型 针对每个页面的样式有不同处理
    pageType: {
      type: String,
      default: ''
    },
    // 是否为活动案例
    activityCase: {
      type: Boolean,
      default: false
    },
    // 是否显示产品价格
    showProductPrice: {
      type: Boolean,
      default: false
    },
    // 是否选中
    selected: {
      type: Boolean,
      default: false
    },
    // 是否显示收藏和点赞
    showCP: {
      type: Boolean,
      default: true
    },
    // 目录路径
    catalogPath: {
      type: String,
      default: ''
    },
    // 自定义点击事件
    customClick: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      isError: false,
      noPicture,
      imageConfig,
      viewNum: 0,
      productPrice: '',
      aiIcon: `${imageOssPath}/case/icon/ai.png`,
      aiWarning: `${imageOssPath}/case/icon/ai-warning.gif`
    }
  },
  computed: {
    // 案例
    isCase() {
      const _businessType = this?.item?.businessType || this?.item?.type || ''
      return ['DESIGN_CASE', 'TEMPLATE_CASE', 'KN_CASE', 'LOCAL_CASE', 'GUILEITUIJIAN_CASE', 'LIFESTYLE_STORE'].includes(_businessType)
    },
    // 产品
    isProduct() {
      const _businessType = this?.item?.businessType || this?.item?.type || ''
      return ['PRODUCT', 'product', 'oboni_applet_product', 'oboni_applet_style'].includes(_businessType)
    },
    // 封面图
    coverImageUrl() {
      const { url, coverImg, image } = this.item || {}
      if (!url && !coverImg && !image) {
        return ''
      }
      return handlePath(url || coverImg || image, this.process)
    },
    // 封面图高度
    coverImageHeight() {
      if (this.item.coverHeight) {
        return this.item.coverHeight
      }
      if (['relatedDetail', 'measuringCase'].includes(this.source)) {
        return '260rpx'
      }
      if (['materialDetail'].includes(this.source)) {
        return '360rpx'
      }
      return ''
    },
    // 封面图模式
    coverImageMode() {
      if (this.item?.coverMode) {
        return this.item.coverMode
      }
      return ['relatedDetail', 'measuringCase', 'materialDetail'].includes(this.source) ? '' : 'widthFix'
    },
    // 标签展示
    showTags() {
      if (!this.item) {
        return null
      }
      const rs = {
        left: [],
        right: []
      }
      const tagTypes = this.item?.tagTypes || []
      const fengge = tagTypes.find((x) => x.code === 'fengge')
      const fenggeTag = fengge ? fengge.tags[0] : null
      fenggeTag && rs.left.push({ typeCode: 'fengge', code: fenggeTag.code, name: fenggeTag.name })
      const mianji = tagTypes.find((x) => x.code === 'mianji')
      const trend = tagTypes.find((x) => x.code === 'trend')
      if (this.trendTagsShow) {
        // 首页
        const trendTag = trend ? trend.tags[0] : null
        trendTag && rs.right.push({ typeCode: 'trend', code: trendTag.code, name: trendTag.name })
      } else {
        const mianjiTag = mianji ? mianji.tags[0] : null
        mianjiTag && rs.left.push({ typeCode: 'mianji', code: mianjiTag.code, name: mianjiTag.name })
      }
      if (this.item.activityName) {
        rs.left.push({ typeCode: 'activity', code: this.item.activityName, name: this.item.activityName })
      }
      return rs
    }
  },
  mounted() {
    // 浏览量
    this.viewNum = this.item?.viewNum || 0
    // 产品价格
    if (this.showProductPrice) {
      const content = this.item?.raw?.content || {}
      const rawContent = isJSON(content) ? JSON.parse(content) : {}
      this.productPrice = rawContent?.productPrice || ''
    }
  },
  methods: {
    handleCount,
    getTextHilightToKeywords,
    handlePath,
    handleBrandTag(list) {
      if (list.length) {
        return Array.from(new Set(list))
      }
      return []
    },
    // 跳转详情
    handleToDetail(item) {
      // 详情业务类型
      const _businessType = item.businessType || item.type

      // 自定义点击事件
      if (this.customClick) {
        this.$emit('click', item)
        return
      }

      // 选中时间
      if (item.selectMode) {
        this.$emit('select', item)
        return
      }

      btnCollector(`sale-tool-${this.item.businessType}-${this.item.isDetail ? 'detail' : 'list'}-click`)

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

      let routeName = ''
      let params = {
        businessType: _businessType,
        marketClassify: this.marketClassify || item.marketClassify
      }

      // 投票
      if (item.showVote && item.votePermission) {
        params.vote = true
      }

      if (['VIDEO', 'VIDEO_SEARCH'].includes(item.type) || _businessType === 'CMS_VIDEO_RECOMMEND') {
        // 视频跳转
        routeName = 'video-list'
        params = {
          videoId: item.createDataSource || item.id,
          categoryId: item.categoryId,
          from: _businessType === 'CMS_VIDEO_RECOMMEND' ? 'overall' : ''
        }
      } else if (item.type === 'FULL_VIEW') {
        // 720全景跳转
        if (!item.fullViewUrl) {
          return this.$Toast(`暂未配置720链接，无法跳转。`)
        }
        routeName = 'h5'
        params = { page: encodeURIComponent(item.fullViewUrl), title: '720全景' }
      } else if (['renovation_treasure_box'].includes(item.businessType)) {
        // 装修百宝箱
        routeName = 'decoration-treasure-box-detail'
        params = {
          articleId: item.createDataSource || item.id,
          categoryId: item.categoryId,
          businessType: item.businessType
        }
      } else if (this.isCase) {
        // 案例
        routeName = this.landscape ? 'case-info-landscape' : 'case-info'
        params.caseId = item.createDataSource || item.id
        if (params.businessType === 'DESIGN_CASE') {
          params.isShowRelation = true
        }
        if (isObject(this.detailParams)) {
          params = { ...params, ...this.detailParams }
        }
      } else if (this.isProduct) {
        // 产品
        routeName = 'material-good-things-detail'
        if (['CMS_EHANDBOOK'].includes(item.source)) {
          routeName = 'material-kitchen-product-detail'
        }
        params.articleId = item.createDataSource || item.id
        params.categoryId = item.categoryId
        params.catalogPath = this.catalogPath
      } else {
        // 通用文章
        routeName = 'mcs-article-detail'
        params.articleId = item.createDataSource || item.id
        params.categoryId = item.categoryId
        params.shareToDownload = item.shareToDownload
        params.isOboli = this.marketClassify === 'ouboli' ? 'yes' : item?.isOboli || ''
        params.isOboni = this.marketClassify === 'ouboni' ? 'yes' : item?.isOboni || ''
      }

      this.viewNum += 1
      this.$jumpTo({
        name: routeName,
        params: params
      })
    },
    // 投票案例状态
    auditStatusShow() {
      const auditStatus = {
        DRAFT: '',
        AUDITING: '专家未点评',
        PASS: '专家已点评',
        NO_PASS: '专家已点评'
      }
      return auditStatus?.[this.item.auditStatus] || ''
    },
    // 删除本地案例
    deleteLocalCase() {
      Confirm({
        content: `确定删除案例《${this.item.title}》吗?`,
        confirmText: '确定',
        confirm: async () => {
          const { status } = await this.$http('case/localCaseDelete', { id: this.item.id })
          if (status) {
            this.$Toast(`删除成功`, () => {
              uni.$emit('localCaseRefresh')
            })
          } else {
            this.$Toast(`删除失败`)
          }
        }
      })
    },
    async onVote() {
      const { status } = await this.$http(
        'case/behaviorCreate',
        {
          businessId: this.item.id,
          businessName: this.item.title,
          businessType: 'LOCAL_CASE',
          actionType: 'VOTE'
        },
        { loading: 'Loading...' }
      )
      if (status) {
        this.$emit('onVote')
      }
    },
    onAiDrawing(imgUrl) {
      const curPage = getCurrentPages().pop()
      const route = curPage.route.replaceAll('/', '_').toUpperCase()
      if (this.index === 0) {
        uni.setStorageSync(`HAS_TRY_AI_DRAWING_${route}`, '1')
      }
      this.$refs.AiDrawingSwitchRef.show(imgUrl)
    },
    showAiDrawing() {
      const page = getCurrentPages().pop()
      return (
        page &&
        [
          'pages-case/tuijiananli/index',
          'pages-case/guileituijian-case/list',
          'pages-case/quanguoanli/index',
          'pages-case/case/info/index',
          'pages-case/national-case/search',
          // 'pages-case/overall-case/searchResult',
          'pages-case/overall-case/search'
        ].includes(page.route)
      )
    },
    onAiDrawingProduct(item) {
      this.$jumpTo({
        name: 'ai-drawing-works-replace',
        params: {
          drawType: 'draw_product',
          saveShareType: 'alone_share',
          aiDrawSchemeId: '',
          productId: item.articleId
        }
      })
    },
    showAiDrawingProduct(item) {
      const hasArticleId = item?.isAiEdit
      const isCaseType = ['PRODUCT'].includes(item.businessType)
      const page = getCurrentPages().pop()
      const isAuthPage = page && ['pages-material/good-things/list'].includes(page.route)
      return hasArticleId && (isCaseType || isAuthPage)
    },
    onAiDrawingClose() {
      this.$emit('onAiDrawingClose')
    },
    onAiDrawingOpen() {
      this.$emit('onAiDrawingOpen')
    }
  }
}
</script>
<style lang="scss" scoped>
.op-case-item {
  position: relative;
  overflow: hidden;
  margin-bottom: 24rpx;
  background-color: #fff;
  border-radius: 12rpx;
  overflow: hidden;
  &.selected {
    border: 1px solid #4378ff;
  }
  &-head {
    border-radius: 8rpx;
    overflow: hidden;
  }
  &-image {
    font-size: 0;
    position: relative;
  }
  &-tag {
    position: absolute;
    top: 0;
    left: 18rpx;
    display: flex;
    .tag {
      margin-right: 8rpx;
      position: relative;
      .tag-bg {
        width: 96%;
        height: 30rpx;
        background: #fff;
        position: absolute;
        top: 4rpx;
        left: 2%;
      }
    }
  }
  .rank-tag {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 40rpx;
    height: 36rpx;
    position: absolute;
    bottom: 0;
    left: 0;
    opacity: 0.5;
    background: #000000;
    border-radius: 0 8rpx 0 0;
    font-size: 24rpx;
    color: #fff;
  }
  &-icon {
    margin-right: 16rpx;
    padding: 12rpx 18rpx 10rpx;
    background: rgba(0, 0, 0, 0.5);
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  &-eye {
    padding: 10rpx 18rpx;
    background: rgba(0, 0, 0, 0.5);
    border-radius: 20px;
    position: absolute;
    bottom: 16rpx;
    right: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  &-video {
    position: absolute;
    right: 20rpx;
    top: 20rpx;
    padding: 8rpx 8rpx 8rpx 12rpx;
    background: rgba(0, 0, 0, 0.4);
    border-radius: 50%;
    border: 2rpx solid rgba(255, 255, 255, 0.15);
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    transform: translateX(4rpx);
  }
  &-status-bar {
    display: flex;
    position: absolute;
    bottom: 16rpx;
    left: 16rpx;
  }
  &-status {
    padding: 12rpx 18rpx 10rpx;
    background: rgba(0, 0, 0, 0.5);
    border-radius: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 20rpx;

    & + & {
      margin-left: 4rpx;
    }
  }
  &-info {
    padding: 16rpx 12rpx;
    background-color: #fff;
    position: relative;
    &-tags {
      display: flex;
      align-items: center;
      margin: 8rpx 0;
      white-space: nowrap;
      overflow: hidden;
      .fengge {
        padding: 4rpx 12rpx;
        background: #eaeffb;
        border-radius: 6rpx;
        font-size: 20rpx;
        font-weight: 400;
        color: #5375cd;
        line-height: 28rpx;
      }
      .mianji {
        padding: 4rpx 12rpx;
        background: #f8f0f4;
        border-radius: 6rpx;
        font-size: 20rpx;
        font-weight: 400;
        color: #b76c6d;
        line-height: 28rpx;
      }
      .activity {
        padding: 4rpx 12rpx;
        background: rgb(253, 235, 212);
        border-radius: 6rpx;
        font-size: 20rpx;
        font-weight: 400;
        color: rgb(245, 155, 39);
        line-height: 28rpx;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      //新品首发
      .newarrival {
        border: 2rpx solid #4077d1;
        color: #3d7dcf;
      }
      //收藏上千
      .collectedbythousands,
      //转发上千
      .sharedbythousands {
        background: #f7edd7;
        color: #b69367;
      }
      //一周内发布
      .publishedwithin7days {
        background: #7b8fa9;
        color: #ffffff;
      }
      //厨房应该怎么装
      .guideline1,
      //大师范厨房改造攻略
      .guideline2,
      //卫生间就要这样装
      .guideline3,
      //卫浴空间定制秘笈
      .guideline4 {
        color: #6cb29f;
        background: #f0f5f6;
      }
      //高颜值
      .goodlook {
        background: linear-gradient(90deg, #f25757 0%, #ffc981 100%);
        color: #ffffff;
      }
      //经典款
      .classic {
        background: #b19255;
        color: #ffffff;
      }
      //空间放大术
      .efficientspace {
        background: #fef4e8;
        color: #e19c56;
      }
      //小编推荐
      .recommend {
        padding: 8rpx 16rpx;
        color: #ffffff;
        background: #4077d1;
      }
    }
    &-tag {
      background-color: #f1f3f5;
      color: #666;
      border-radius: 4rpx;
      margin-right: 12rpx;
      margin-top: 8rpx;
      line-height: 1;
      padding: 6rpx 16rpx;
      font-size: 24rpx;
      font-weight: 400;
      &:first-child {
        margin-left: 0;
      }
    }
    &-tag2 {
      border-radius: 6rpx;
      padding: 4rpx 12rpx;
      font-size: 20rpx;
      line-height: 28rpx;
      font-weight: 400;
    }
    &-price {
      color: #ec2323;
      font-weight: 500;
      line-height: 50rpx;
    }
    &-brandTag {
      background: #e8efff;
      color: #4378ff;
      padding: 5rpx 12rpx;
      border-radius: 10rpx;
      text-align: center;
      font-size: 22rpx;
      display: inline-block;
    }
    &-name {
      word-break: break-word;
      font-size: 24rpx;
      font-weight: 400;
      line-height: 40rpx;
      color: #000000;
    }
    .activity-case-title {
      font-size: 34rpx;
      font-weight: bold;
    }
    .video-category {
      display: inline-block;
      margin-top: 8rpx;
      background: #edeff2;
      color: #5375cd;
      font-size: 24rpx;
      font-weight: 400;
      line-height: 33rpx;
      padding: 0 12rpx;
      border-radius: 6rpx;
    }
  }
  &-footer {
    display: flex;
    margin-top: 28rpx;
    /deep/ .u-icon {
      margin-right: 6rpx;
    }
    &-menu {
      font-size: 24rpx;
      color: #333333;
      white-space: nowrap;
      /deep/ .u-icon {
        color: #444444;
        font-size: 24rpx;
        margin-right: 10rpx;
      }
    }
  }
}

.activity {
  .author {
    margin: 16rpx 0;
    font-size: 30rpx;

    .face {
      flex-shrink: 0;
      width: 60rpx;
      height: 60rpx;
      margin-right: 6rpx;
      border-radius: 50%;
      overflow: hidden;

      image {
        width: 100%;
        height: 100%;
      }
    }
  }

  .address {
    margin-bottom: 10rpx;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
    font-size: 24rpx;
  }

  .vote {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 24rpx;

    .vote-count {
      .count {
        font-size: 34rpx;
        font-weight: bold;
        color: #4378ff;
      }
    }

    .vote-btn {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 126rpx;
      height: 60rpx;
      background-image: linear-gradient(90deg, #4378ff 1%, #1b157c 100%);
      border-radius: 30rpx;
      font-size: 28rpx;
      color: #fff;
    }
  }
}

.my-checkbox {
  position: absolute;
  left: 10rpx;
  bottom: 10rpx;
  z-index: 10;
  width: 60rpx;
  height: 60rpx;
  border-radius: 34rpx;
  border: 1rpx solid #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
