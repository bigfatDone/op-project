<template>
  <view class="op-home__container">
    <!-- 轮播模块 -->
    <view class="carouse-container">
      <div class="carouse-content">
        <u-swiper
          :list="carouselList"
          keyName="imagePath"
          :interval="4000"
          height="500rpx"
          imgMode="widthFix"
          indicator
          indicatorMode="dot"
          circular
          radius="0 0 40rpx 40rpx"
          bgColor="transparent"
          indicatorActiveColor="#FFF"
          indicatorInactiveColor="#FFF"
          @click="homeCarouselClick"
          :indicatorStyle="{ bottom: '60rpx' }"
        ></u-swiper>
      </div>
    </view>

    <!-- 搜索框 -->
    <view class="search-container">
      <div class="home-search-box op-flex op-flex-xy-center">
        <div class="panel op-p-x-base op-flex-1 op-flex op-flex-xy-center">
          <view class="op-p-r-10" @click="handleSearch">
            <u-icon name="search" size="50rpx" color="#BEBECC"></u-icon>
          </view>
          <div class="op-flex-1 op-m-r-base placeholder" @click="handleSearch">{{ placeholder || '案例/产品/小区等' }}</div>
          <view class="op-p-l-10 op-flex-xy-center" @click="handleSweepCode">
            <sl-icon name="saoma" color="#333" size="32rpx"></sl-icon>
          </view>
        </div>
      </div>
      <div v-if="chargingFnDisabled" class="vip-tag" @click.stop="showChargingPopup"></div>
    </view>

    <!-- ai绘图-->
    <div class="op-relative" style="margin: 0 24rpx 16rpx" v-if="isLogined">
      <view @click="$jumpTo({ name: 'ai-drawing' })">
        <sl-image-custom
          width="100%"
          mode="widthFix"
          bgColor="transparent"
          src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/home-btn.gif"
        ></sl-image-custom>
      </view>
      <div v-if="chargingFnDisabled" class="vip-tag" @click.stop="showChargingPopup"></div>
    </div>
    <!-- 消息模块 -->
    <MessageNotice v-if="isLogined" ref="messageNoticeRef"></MessageNotice>

    <!-- 功能排行榜模块 -->
    <FeatureRanking v-if="isLogined" />

    <!-- 政府补贴 企业补贴-->
    <view v-for="(item, index) in homeActivityList" :key="index">
      <div class="op-relative" style="margin: 0 24rpx 16rpx" v-if="(item.type === 'guobu' && stateSubsidyShow) || item.type === 'qibu'">
        <view @click="$jumpTo({ name: 'gb-activity-list', params: { homeActivityType: item.type } })">
          <sl-image-custom
            width="100%"
            mode="widthFix"
            bgColor="transparent"
            radius="12rpx"
            :src="handlePath(item.image || DEFAULT_NO_DATA_IMAGE, 1000)"
          ></sl-image-custom>
        </view>
        <div v-if="chargingFnDisabled && item.type === 'guobu'" class="vip-tag" @click.stop="showChargingPopup"></div>
      </div>
    </view>

    <!-- 场景模块 -->
    <view class="scenarioization-menu">
      <view
        class="scenarioization-item op-relative"
        v-for="(item, index) in scenarioization"
        :key="index"
        @click="handleJumpTo(item, item.routeName)"
      >
        <sl-image-custom
          width="343rpx"
          height="190rpx"
          radius="12rpx"
          bgColor="transparent"
          mode="aspectFill"
          :src="item.image"
        ></sl-image-custom>
      </view>
    </view>

    <!-- 每日朋友圈 -->
    <div class="op-relative" v-if="isLogined">
      <view class="title-line op-flex-y-center op-flex-between">
        <view class="title-line-content op-flex-xy-center">
          <div class="title">每日朋友圈</div>
          <div class="dot" v-if="newMomentMaterialsCount">+{{ newMomentMaterialsCount }}</div>
        </view>
        <view class="title-line-right op-flex-xy-center" @click="$jumpTo({ name: 'group-info' })">
          <view class="title-line-right-text">更多</view>
          <u-icon name="arrow-right" color="#999" size="24rpx"></u-icon>
        </view>
      </view>
      <MomentMaterials ref="MomentMaterials" />
      <div v-if="chargingFnDisabled" class="vip-tag" @click.stop="showChargingPopup"></div>
    </div>

    <!-- 内容上新 -->
    <div class="op-relative" v-if="isLogined">
      <view class="title-line">
        <div class="title">内容上新</div>
      </view>
      <view class="new-content">
        <view class="item" v-for="(item, index) in contentList" :key="index" @click="handleJump(item)">
          <sl-image-custom width="343rpx" height="261rpx" mode="aspectFill" :src="item.image"></sl-image-custom>
          <view class="title op-flex-y-center">
            <text>{{ item.title }}</text>
            <text class="badge" v-if="item.badge">+{{ item.badge }}</text>
          </view>
          <view class="date">{{ item.date }}</view>
        </view>
      </view>
      <div v-if="chargingFnDisabled" class="vip-tag" @click.stop="showChargingPopup"></div>
    </div>
    <!-- 未登录的悬浮模块 -->
    <view
      v-if="isBindMp === 'NO' && !userInfo"
      class="no-login-tips"
      :style="{ bottom: `calc(${safeAreaBottom}px + 50px + 23rpx)` }"
      @click="toLoginPage(true)"
    >
      <view class="bg2"></view>
      <view class="bg1"></view>
      <view class="op-flex op-flex-y-center op-flex-between">
        <view class="op-flex op-flex-y-center op-flex-between">
          <view class="no-login-icon op-flex-xy-center">
            <sl-icon name="kehuxinxi" color="#FFF" size="16"></sl-icon>
          </view>
          <view class="no-login-text">仅限于欧派集团及经销商员工使用</view>
        </view>
        <view class="no-login-btn">立即登录</view>
      </view>
    </view>

    <!-- 直播悬浮模块 -->
    <LiveBroadcastModule ref="liveBroadcastModuleRef" :checkLivingData="checkLivingData"></LiveBroadcastModule>

    <!-- 集团资讯弹窗 -->
    <GroupInfoMask ref="groupInfoMask" @show="handlePopupShow('groupInfoMask')" @close="handlePopupClose('groupInfoMask')"></GroupInfoMask>

    <!-- 首页cms弹框 -->
    <CmsMask ref="cmsMask" @show="handlePopupShow('cmsMask')" @closeMask="handlePopupClose('cmsMask')"></CmsMask>

    <!--  活动海报上新弹窗  -->
    <ActivityPosterPopup
      ref="activityPosterPopupRef"
      :activityPoster="activityPoster"
      @show="handlePopupShow('activityPosterPopupRef')"
      @close="handlePopupClose('activityPosterPopupRef')"
    ></ActivityPosterPopup>

    <!--  红包  -->
    <Redpacket @show="handlePopupShow('redpascket')" @close="handlePopupClose('redpacket')"></Redpacket>

    <!-- 收费（续费）提醒弹窗 -->
    <ChargingPopup ref="ChargingPopup" @show="handlePopupShow('ChargingPopup')" @close="handlePopupClose('ChargingPopup')"></ChargingPopup>

    <!-- 月度简报 -->
    <MonthReportPopup
      ref="MonthReportPopupRef"
      @show="handlePopupShow('MonthReportPopupRef')"
      @close="handlePopupClose('MonthReportPopupRef')"
      @change="versionPopupChange"
    ></MonthReportPopup>

    <u-popup :show="showPopupNewContentPopupRef" round="8" mode="center" :safeAreaInsetBottom="false">
      <view class="new-content-popup">
        <view class="close-icon" @click="closePopupNewContentPopupRef">
          <u-icon name="close" size="20px" color="#b4b6ba"></u-icon>
        </view>
        <view class="popup-title">超级导购内容更新啦</view>
        <view class="image">
          <sl-image-custom
            width="100%"
            height="360rpx"
            mode="aspectFit"
            :src="handlePath(coverImageNewContentPopupRef || DEFAULT_NO_DATA_IMAGE, 720)"
          ></sl-image-custom>
        </view>
        <view class="btn-box">
          <view class="btn confirm" @click="jumpToMoreNewContentPopupRef">立即查看</view>
        </view>
      </view>
    </u-popup>

    <u-safe-bottom></u-safe-bottom>
    <sl-tabbar type="home"></sl-tabbar>
  </view>
</template>

<script>
import env from '@/utils/env'
import { mapGetters, mapActions } from 'vuex'
import { handlePath, isJSON, asyncdDelay, getQrCodeContent, isArray, formatDate, handlePathV2 } from '@/utils/tools'
import { ACCESS_TOKEN, DEFAULT_NO_DATA_IMAGE } from '@/utils/_var.js'
import { toLoginPage, getSystemInfoSync } from '@/utils/uniapi.js'
import { Alert } from '@/utils/dialog'
import { homeCmsManage, scenarioization } from './config'

import lockScrollMixin from '@/libs/pages-global-mixin/lockScroll.js'
import SwiperHandleMixin from '@/pages/static/SwiperHandleMixin'

import LiveBroadcastModule from './components/live-broadcast-module'
import MomentMaterials from './components/moment-materials'
import CmsMask from './components/video-mask/cms'
import GroupInfoMask from './components/group-info-mask'
import ChargingPopup from './components/charging-popup' // 收费弹窗
import ActivityPosterPopup from './components/activity-poster-popup'
import FeatureRanking from './components/feature-ranking'
import Redpacket from '@/root-components/redpacket'
import MonthReportPopup from './components/month-report-popup'
import MessageNotice from '@/root-components/message-notice'

const now = '暂无相关更新'
const imageOssPath = '/MTDS/sale-tool-frontend/images/scenarioization/home2-new-content-'
const getImgPath = (imgName) => handlePathV2({ path: imageOssPath + imgName, ossIsPro: true, process: 343 })

export default {
  components: {
    FeatureRanking,
    MomentMaterials,
    LiveBroadcastModule,
    CmsMask,
    ChargingPopup,
    GroupInfoMask,
    ActivityPosterPopup,
    Redpacket,
    MonthReportPopup,
    MessageNotice
  },
  mixins: [lockScrollMixin, SwiperHandleMixin],
  data() {
    return {
      placeholder: '',
      isPageActive: true,
      DEFAULT_NO_DATA_IMAGE,
      carouselList: [], // 轮播数据
      scenarioization, // 场景化菜单
      newMomentMaterialsCount: 0,
      popupList: [],
      currentPopup: '',
      activityPoster: {},
      coverImageNewContentPopupRef: '',
      showPopupNewContentPopupRef: false,
      stateSubsidyShow: false,
      // 内容上新数据
      contentList: [
        {
          key: 'case',
          title: '案例内容已上新',
          badge: 0,
          date: now,
          jumpModulePage: false,
          moduleRoute: 'tuijiananli',
          image: getImgPath('1.jpg')
        },
        {
          key: 'product',
          title: '配套产品已上新',
          badge: 0,
          date: now,
          jumpModulePage: false,
          moduleRoute: 'scenarioization-product',
          image: getImgPath('2.jpg')
        },
        {
          key: 'certificate_related',
          title: '证书手册已上新',
          badge: 0,
          date: now,
          jumpModulePage: false,
          moduleRoute: 'brand-strength',
          image: getImgPath('3.jpg')
        },
        {
          key: 'service_tool',
          title: '套餐案例已上新',
          badge: 0,
          date: now,
          jumpModulePage: false,
          moduleRoute: 'hot-package',
          image: getImgPath('4.jpg')
        }
      ],
      homeActivityList: [
        {
          type: 'guobu',
          image: `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-business/zhengfubutie/home-banner.jpg?v=3`
        },
        {
          type: 'qibu',
          image: `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-business/zhengfubutie/qibu-banner.jpg`
        }
      ]
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'isBindMp', 'chargingFnDisabled', 'workPermissionsMapList']),
    // 是否已登录
    isLogined() {
      return this.userInfo ? this.userInfo.id : undefined
    },
    safeAreaBottom() {
      const systemInfo = getSystemInfoSync()
      const safeAreaBottom = systemInfo?.safeAreaInsets?.bottom || 0
      return +safeAreaBottom
    }
  },
  watch: {
    isLogined: {
      immediate: true,
      deep: true,
      handler: async function (value) {
        // console.log('isLogined changed', value, new Date())
        this.loading = ''
        if (value && this.isPageActive) {
          await this.getWorkUcPermissions({ isReload: true })
          // 获取用户常用菜单
          this.getHasNewData()
          this.getNewArticleCount()
          // 政府补贴入口
          this.stateSubsidyInit()
          this.getSearchKeywordRecommend()
          this.newContentInit()
          this.NewContentPopupRefInit()
          setTimeout(async () => {
            // 初始化是否已缴费
            this.$refs?.ChargingPopup && (await this.$refs.ChargingPopup.init())
            // 集团资讯弹窗
            this.$refs?.groupInfoMask && this.$refs.groupInfoMask.init()
            this.$refs?.MomentMaterials && this.$refs.MomentMaterials.init()
            // 已购买VIP账号功能
            if (!this.chargingFnDisabled) {
              // 首页弹窗
              this.getCmsPopUpPage()
              // 培训直播模块初始化
              this.$refs?.liveBroadcastModuleRef && this.$refs.liveBroadcastModuleRef.getTrainingLive()
              // 视频模块初始化
              this.$refs?.advertVideoRef && this.$refs.advertVideoRef.init()
              // 消息提示
              // this.$refs?.guidancePopupRef && this.$refs.guidancePopupRef.initPopup()
              this.$refs?.messageNoticeRef && this.$refs.messageNoticeRef.initMesage()
              // 月度报表
              this.$refs?.MonthReportPopupRef && this.$refs.MonthReportPopupRef.init()
            }
          }, 1000)
        }
      }
    }
  },
  async onLoad(query) {
    let options = this.$deepClone(query)
    if (options?.scene) {
      const sceneData = await getQrCodeContent(options.scene)
      options = { ...options, ...sceneData }
    }
    this.getCmsInfoPage()
    await asyncdDelay(100)

    // 直播培训业务
    const livNotifyFlag = this.$storage.getItem('LIVE_NOTIFY')
    if (options?.scanType === 'liveTraining' || livNotifyFlag) {
      delete options.scanType
      this.initLiveNotify(livNotifyFlag, options?.id || '')
    }
    if (options?.scanType === 'liveTraining') {
      delete options.scanType
      this.initLiveNotifyZhixuetang(options?.id || '')
    }

    // 已登录的页面请放入是否登录判断里面
  },
  methods: {
    ...mapActions(['getWorkUcPermissions', 'getHasNewData']),
    toLoginPage,
    handlePath,

    // #region 新内容弹窗
    async NewContentPopupRefInit() {
      const { status, data } = await this.$http('home/selectArticleActivityCoverImage')
      if (status && data) {
        this.coverImageNewContentPopupRef = data
        this.handlePopupShow('NewContentPopupRef')
      }
    },
    closePopupNewContentPopupRef() {
      this.showPopupNewContentPopupRef = false
      this.handlePopupClose('NewContentPopupRef')
    },
    jumpToMoreNewContentPopupRef() {
      this.closePopupNewContentPopupRef()
      this.$jumpTo({
        name: 'new-content'
      })
    },
    // #endregion

    // #region 首页搜索框内容
    async getSearchKeywordRecommend() {
      const { status, data } = await this.$http('home/getSearchKeywordRecommend', { type: 'super_guide_home_search' })
      if (status && data.length) {
        // 随机取数组中的一个显示
        this.placeholder = data[Math.floor(Math.random() * data.length)]
      }
    },
    async handleSearch() {
      const { verify } = await this.verifyStatus({ permission: '', role: '' })
      if (!verify) {
        return
      }
      this.$jumpTo({
        name: 'overall-search',
        params: {
          placeholder: encodeURIComponent(this.placeholder),
          type: ''
        }
      })
    },
    handleSweepCode() {
      this.$jumpTo({
        name: 'scan-code'
      })
    },
    // #endregion
    showChargingPopup() {
      uni.$emit('showChargingPopup')
    },
    versionPopupChange(isShow) {
      this.lockScrollChange('versionPopup', isShow)
    },
    chargingMaskChange(isShow) {
      this.lockScrollChange('chargingMask', isShow)
    },
    handleCmsParams(type) {
      // CMS环境配置
      const websiteIds = homeCmsManage[type].websiteIds
      const categoryIds = homeCmsManage[type].categoryIds
      const params = {
        infoType: 'info_article,info_vidio',
        pageNum: 1,
        pageSize: 20,
        searchKeyWords: '',
        categoryId: categoryIds[env.nodeEnvType],
        websiteId: websiteIds[env.nodeEnvType],
        liveStatus: '',
        isAnd: '1',
        sidx: '',
        sord: '',
        status: 1
      }

      return params
    },
    // 获取首页轮播数据
    async getCmsInfoPage() {
      try {
        const params = this.handleCmsParams('carousel')
        // const params = {
        //   searchType: 'mtds_superguide',
        //   articleStatus: 'published',
        //   sortList: [{ col: 'publish_dt', desc: true }],
        //   pageNo: 1,
        //   pageSize: 20,
        //   catalogId: homeCmsManage['carousel'].categoryIds[env.nodeEnvType]
        // }
        // const { status, data } = await this.$http('home/selectArticlePage', params, { hasToast: false })
        const { status, data } = await this.$http('home/getCmsInfoPage', params, { hasToast: false })
        const records = data?.records || []
        if (!status || !records.length) {
          this.carouselList = [
            {
              imagePath: 'https://mtdsrestest.oppein.com/CMS/Public/798232245827112960.png?x-oss-process=image/resize,w_1024'
            }
          ]
          return
        }
        this.carouselList = this.carouselCommonFilter(records)
        this.saveActivityBanner(records)
      } catch (error) {
        console.error('getCmsInfoPage error', error)
      }
    },
    // 轮播跳转
    homeCarouselClick(index) {
      const data = this.carouselList[index]
      const extendValue = isJSON(data.extendValue) ? JSON.parse(data.extendValue) : {}
      if (this.chargingFnDisabled && extendValue?.subTitle?.includes('VIP')) {
        this.showChargingPopup()
        return
      }
      // const extendValue = isJSON(data.extendValue || data.expandInfo) ? JSON.parse(data.extendValue || data.expandInfo) : {}
      if (extendValue && extendValue.click_is_popup === '1') {
        this.$nextTick(async () => {
          if (this.$refs.cmsMask) {
            this.$refs.cmsMask.initData(data)
          }
        })
      } else {
        this.carouselCommonJump({ data, biType: 'homeCarouse' })
      }
    },
    async getNewArticleCount() {
      // const catalogIdObj = { PRO: '883329112344928256', UAT: '883314389439651840' }
      const catalogIdObj = { PRO: '883317183912124418', UAT: '883314641580232704' }
      try {
        const { status, data, message } = await this.$http('business/selectNewArticleCount', {
          catalogId: catalogIdObj[env.nodeEnvType]
        })
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '目录获取失败')
          return
        }
        if (data.countMap) {
          this.newMomentMaterialsCount = data.countMap[catalogIdObj[env.nodeEnvType]]
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    async checkPopupFn(extendValue) {
      const resData = await this.$http(
        'home/checkPopup',
        {
          userId: this.userInfo?.id || '',
          openId: this.$bi_collector.BIOption.openid,
          unionId: this.$bi_collector.BIOption.unionid,
          contentId: extendValue?.id || '',
          ruleCode: extendValue?.homeModalRuleId || '',
          appCode: env.appCode,
          subAppCode: env.subAppCode,
          belongMarketClassify: ''
        },
        { hasToast: false }
      )
      return resData.status && resData.data
    },
    // 获取首页弹框数据
    async getCmsPopUpPage() {
      const params = this.handleCmsParams('popUp')
      const { status, data } = await this.$http('home/getCmsInfoPage', params, { hasToast: false })
      const records = data?.records || []
      if (!status || !records.length) {
        return
      }
      const popupVerify = await records.reduce(
        async (prev, next) => {
          const extendValue = isJSON(next.extendValue) ? JSON.parse(next.extendValue) : {}
          extendValue.id = next.id
          prev = await prev
          // 不存在符合规则 并且 不存在校验规则 继续校验下个弹窗数据
          if (!prev.status && extendValue?.homeModalRuleId) {
            prev = {
              status: await this.checkPopupFn(extendValue),
              popupData: extendValue
            }
          }
          return prev
        },
        Promise.resolve({
          status: false,
          popupData: null
        })
      )
      if (popupVerify.status && popupVerify.popupData) {
        this.popUp = popupVerify.popupData
        this.$refs.cmsMask.initData(this.popUp)
      }
    },
    // 初始化培训直播逻辑
    async initLiveNotify(livNotifyFlag = '', id = '') {
      this.$storage.removeItem('LIVE_NOTIFY')
      const { liveStatus, id: detailId } = await this.checkLivingData(id)
      if (liveStatus === 'living') {
        const _this = this
        const accessToken = this.$storage.getItem(ACCESS_TOKEN)
        if (!accessToken) {
          Alert(
            '正在培训直播中，登录后即可观看直播',
            () => {
              _this.$storage.setItem('LIVE_NOTIFY', liveStatus)
              toLoginPage(true)
            },
            '前往登录'
          )
        } else {
          this.$jumpTo({
            name: 'live-training-room',
            params: {
              detailId: id || detailId
            }
          })
        }
        return
      } else if (id) {
        this.$jumpTo({ name: 'live-training-history' })
      } else if (livNotifyFlag === 'liveNotifyHistory') {
        this.$jumpTo({ name: 'live-training-history' })
      } else {
        this.$jumpTo({ name: 'live-training-index' })
      }
    },
    // 初始化培训直播逻辑
    async initLiveNotifyZhixuetang(id = '') {
      const { liveStatus, id: detailId } = await this.checkLivingZhixuetangData(id)
      if (liveStatus === 'living') {
        const accessToken = this.$storage.getItem(ACCESS_TOKEN)
        if (!accessToken) {
          Alert(
            '正在培训直播中，登录后即可观看直播',
            () => {
              toLoginPage(true)
            },
            '前往登录'
          )
          return
        }
        this.$jumpTo({
          name: 'zhixuetang-history',
          params: {
            liveStatus,
            detailId: id || detailId
          }
        })
      }
    },
    // 查询正在直播中的数据
    async checkLivingData(id = '') {
      const categoryIds = {
        UAT: '1646430751120687105',
        PRO: '1645232704818339841'
      }
      const params = {
        categoryId: categoryIds[env.nodeEnvType],
        getSubCategory: false,
        liveStatus: 'living',
        pageNo: 1,
        pageSize: 1
      }
      if (id) {
        params.id = id
      }
      const { status, data } = await this.$http('business/findLiveListByCategoryIdNotAnonymous', params)
      const records = data?.records || []
      const liveNotifyInfo = status && records.length ? (id ? records.find((x) => x.id === id) || {} : records[0]) : {}
      return new Promise((resolve) => {
        resolve(liveNotifyInfo)
      })
    },
    // 查询正在直播中的数据-制造知学堂
    async checkLivingZhixuetangData(id = '') {
      const categoryIds = {
        UAT: '1706214928452046849',
        PRO: '1712472829791322114'
      }
      const params = {
        categoryId: categoryIds[env.nodeEnvType],
        getSubCategory: false,
        liveStatus: 'living',
        pageNo: 1,
        pageSize: 1
      }
      if (id) {
        params.id = id
      }
      const { status, data } = await this.$http('business/findLiveListByCategoryIdNotAnonymous', params)
      const records = data?.records || []
      const liveNotifyInfo = status && records.length ? (id ? records.find((x) => x.id === id) || {} : records[0]) : {}
      return new Promise((resolve) => {
        resolve(liveNotifyInfo)
      })
    },
    // 统一控制弹窗显示
    handlePopupShow(type) {
      if (type) {
        this.popupList.push(type)
        const typeSort = {
          ChargingPopup: 0, // 收费弹窗
          // versionPopupRef: 1, // 版本提示
          NewContentPopupRef: 1, //内容上新
          roleChoosePopupRef: 2, // 选择角色模板
          MonthReportPopupRef: 3, // 月度简报
          redpacket: 4, // 红包
          groupInfoMask: 5, // 集团资讯弹窗
          activityPosterPopupRef: 6, // 活动海报上新弹窗
          cmsMask: 7 // 首页cms弹框
        }
        this.popupList.sort((pre, next) => {
          return typeSort[pre] - typeSort[next]
        })
      }
      if (!this.currentPopup && this.popupList.length) {
        this.currentPopup = this.popupList.shift()
        this.lockScroll('pages/home/index', this.currentPopup)
        if (this.currentPopup === 'redpacket') {
          uni.$emit('homePopupShow', 'redpacket')
        } else if (this.currentPopup === 'NewContentPopupRef') {
          this.showPopupNewContentPopupRef = true
        } else {
          this.$refs[this.currentPopup] && this.$refs[this.currentPopup].show()
        }
      }
    },
    handlePopupClose(type) {
      this.unlockScroll(type)
      this.currentPopup = ''
      // 显示下一个弹窗
      this.handlePopupShow()
    },
    activityPosterUpdate(value) {
      if (this.chargingFnDisabled) {
        return
      }
      this.activityPoster = value
      this.handlePopupShow('activityPosterPopupRef')
    },
    // 获取用户可以参与的补贴活动，无数据不显示
    async stateSubsidyInit() {
      const { data } = await this.$http('stateSubsidy/subsidyOrderActivityList')
      this.stateSubsidyShow = isArray(data) ? !!data.length : false
    },
    // 内容上新初始化
    async newContentInit() {
      const { status, data } = await this.$http('home/selectArticleActivityByModuleCode', {
        moduleCodeList: this.contentList.map((x) => x.key)
      })
      if (status && data) {
        this.contentList.forEach((x) => {
          const find = data.find((f) => f?.moduleCode === x.key)
          if (find) {
            x.badge = find.articleCount
            if (find.articleCount) {
              x.date = formatDate(find.syncDt, 'yyyy/MM/dd HH:mm')
            }
            x.jumpModulePage = find.jumpModulePage
            x.id = find.id
          }
        })
      }
    },
    handleJump(item) {
      if (item.jumpModulePage && item.moduleRoute) {
        this.$jumpTo({ name: item.moduleRoute })
      } else {
        this.$jumpTo({ name: 'new-content', params: { id: item.id || '', moduleCode: item.key } })
      }
    }
  },
  async onShow() {
    uni.hideTabBar({ animation: false })
    uni.$off('singleTagsetTagList')
    this.isPageActive = true
  },
  onHide() {
    this.isPageActive = false
  },
  // 下拉刷新
  async onPullDownRefresh() {
    uni.showLoading({ title: 'loading...' })
    this.getCmsInfoPage()
    this.$refs?.liveBroadcastModuleRef && this.$refs.liveBroadcastModuleRef.getTrainingLive()
    uni.stopPullDownRefresh()
    uni.hideLoading()
  }
}
</script>

<style>
page {
  background-color: #f5f6f7;
}
</style>
<style lang="scss" scoped>
.op-home__container {
  padding-bottom: 50px;
  box-sizing: border-box;
  .carouse {
    transform: rotate(0deg);
    border-radius: 0 0 40rpx 40rpx;
    overflow: hidden;
    &-container {
      position: relative;
      height: 500rpx;
      border-radius: 0 0 40rpx 40rpx;
      overflow: hidden;
      transform: rotate(0deg);
    }
    &-content {
      border-radius: 0 0 40rpx 40rpx;
      overflow: hidden;
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      /deep/ .u-swiper-indicator__wrapper__dot {
        width: 32rpx;
        height: 6rpx;
        border-radius: 0;
        opacity: 0.5;
        &--active {
          opacity: 1;
        }
      }
    }
  }
}
.search-container {
  position: relative;
  margin: -40rpx 80rpx 24rpx;
  .panel {
    background-color: #fff;
    box-shadow: 0px 10rpx 16rpx 0px rgba(243, 243, 243, 0.5);
    height: 80rpx;
    line-height: 80rpx;
    border-radius: 40rpx;
  }
  .placeholder {
    font-size: 28rpx;
    font-weight: 400;
    color: #bebecc;
    line-height: 40rpx;
  }
}

.no-login-tips {
  position: fixed;
  left: 24rpx;
  right: 24rpx;
  z-index: 99;
  bottom: 300rpx;
  border-radius: 999rpx;
  padding: 10rpx;
  overflow: hidden;
  .bg1,
  .bg2 {
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    backdrop-filter: blur(14px);
  }
  .bg1 {
    background: rgba(202, 217, 255, 0.22);
    opacity: 0.95;
  }
  .bg2 {
    background: linear-gradient(228deg, #78b0ff 0%, #366fff 100%);
    opacity: 0.4;
  }
  .no-login-icon {
    width: 60rpx;
    height: 60rpx;
    background: linear-gradient(180deg, #4d96ff 0%, #1a54e9 100%);
    border-radius: 999rpx;
    z-index: 1;
  }
  .no-login-text {
    font-size: 28rpx;
    font-weight: 500;
    line-height: 40rpx;
    color: #fff;
    z-index: 1;
    margin-left: 16rpx;
  }
  .no-login-btn {
    height: 50rpx;
    line-height: 50rpx;
    background: linear-gradient(90deg, #5e8bff 0%, #4378ff 100%);
    border-radius: 999rpx;
    font-size: 24rpx;
    font-weight: 500;
    color: #fff;
    z-index: 1;
    padding: 0 24rpx;
    margin-right: 5rpx;
  }
}

.scenarioization-menu {
  padding-left: 24rpx;
  display: flex;
  flex-wrap: wrap;
  .scenarioization-item {
    width: 343rpx;
    height: 190rpx;
    margin-right: 16rpx;
    margin-bottom: 16rpx;
  }
}
.title-line {
  margin-top: 16rpx;
  padding: 24rpx 30rpx;
  .title {
    height: 50rpx;
    line-height: 50rpx;
    font-family: PingFangSC-Medium;
    font-weight: 500;
    font-size: 36rpx;
    color: #333333;
  }
  .dot {
    margin-left: 10rpx;
    padding: 0 8rpx;
    height: 28rpx;
    line-height: 28rpx;
    background: #ff3141;
    border-radius: 14rpx;

    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 18rpx;
    color: #ffffff;

    text-align: center;
  }
  .title-line-right-text {
    line-height: 33rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
    color: #999;
  }
}
.new-content {
  display: flex;
  flex-wrap: wrap;
  padding-left: 24rpx;
  .item {
    width: 343rpx;
    height: 403rpx;
    background: #ffffff;
    border-radius: 8rpx;
    overflow: hidden;
    margin-right: 16rpx;
    margin-bottom: 16rpx;
  }
  .title {
    margin: 26rpx 19rpx 15rpx;
    line-height: 40rpx;
    height: 40rpx;
    font-family: PingFangSC-Medium;
    font-weight: 500;
    font-size: 28rpx;
    color: #333333;
  }
  .date {
    margin: 0 19rpx 26rpx;
    height: 33rpx;
    line-height: 33rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
  }
  .badge {
    margin-left: 14rpx;
    padding: 0 8rpx;
    height: 28rpx;
    line-height: 28rpx;
    background: #ff3141;
    border-radius: 14rpx;

    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 18rpx;
    color: #ffffff;
  }
}
.new-content-popup {
  background: #fff;
  width: 670rpx;
  box-sizing: border-box;
  border-radius: 16rpx;
  .close-icon {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding: 24rpx 24rpx 10rpx 0;
  }
  .popup-title {
    text-align: center;
    font-size: 40rpx;
    font-weight: 600;
    color: #333;
  }
  .image {
    margin-top: 40rpx;
    margin-bottom: 40rpx;
  }
  .btn-box {
    padding: 0 24rpx 40rpx 24rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    .btn {
      width: 300rpx;
      height: 90rpx;
      text-align: center;
      line-height: 90rpx;
      border-radius: 50rpx;
    }
    .close {
      border: 1rpx solid #ccc;
      color: #666;
    }
    .confirm {
      background: #4378ff;
      color: #fff;
    }
  }
}
</style>
