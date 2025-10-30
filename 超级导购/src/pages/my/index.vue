<template>
  <view class="op-my-container">
    <u-sticky bgColor="#f1f3f5">
      <view class="head-container-bg"></view>
      <view id="head-container" class="head-container" @click.stop="$jumpTo('my-info')">
        <view class="title">工作台</view>
        <view class="info op-flex-y-center">
          <view class="avatar-box">
            <view class="avatar" :class="[chargingObj.existPay && 'vip-bg']">
              <u-image width="130rpx" height="130rpx" :lazyLoad="false" shape="circle" :src="avatarSrc" alt="头像"></u-image>
            </view>
            <view class="vip-logo" v-if="chargingObj.existPay"></view>
            <view class="referral-logo" v-if="isReferral"></view>
          </view>
          <view class="op-flex-1" v-if="userInfo">
            <view class="name-line op-flex-y-center op-flex-between">
              <view class="op-flex-y-center">
                <view class="my-name">{{ userInfo.name || userInfo.name }}</view>
                <view class="my-positions op-nowrap">{{ positions || '-' }}</view>
                <view class="my-level op-nowrap" v-if="userLevel">{{ userLevel + '级' }}</view>
              </view>
              <u-icon name="arrow-right" color="#999"></u-icon>
            </view>
            <view class="desc op-flex-y-center">
              <view class="icon"><sl-icon name="shoujihao2" color="#666" size="13"></sl-icon></view>
              {{ userInfo.mobile || '-' }}
            </view>
            <view class="desc op-flex-y-center">
              <view class="icon"><sl-icon name="weizhi1" color="#666" size="12"></sl-icon></view>
              {{ orgInfo }}
            </view>
            <div class="desc" v-if="chargingExpireDt && (chargingObj.dontNotify || !isRenewal)">有效期至 {{ chargingExpireDt }}</div>
            <view class="desc" v-if="env.nodeEnvType === 'UAT'">测试环境(UAT)</view>
          </view>
        </view>
      </view>
    </u-sticky>
    <!-- 续费提醒 -->
    <div class="time-notify op-flex-y-center" v-if="chargingExpireDt && !chargingObj.dontNotify && isRenewal">
      <div class="tips op-flex-1">
        <span v-if="!chargingObj.existPay">会员已到期</span>
        <span v-else-if="chargingObj.inWhiteList">会员免费体验有效期至{{ chargingExpireDt }}</span>
        <span v-else>有效期至{{ chargingExpireDt }}，到期将自动续费</span>
      </div>
      <div class="btn" @click="$jumpTo({ name: 'charging-index' })">{{ chargingObj.actionType === 'open' ? '立即' : '申请' }}续费</div>
    </div>

    <!-- 提醒模块：消息/公告/收藏 -->
    <view class="collect-container op-flex">
      <view class="op-flex-1 op-relative item" v-for="(item, index) in noticeList" :key="index" @click="noticeJump(item)">
        <view class="op-flex op-flex-x-center">
          <sl-icon :name="item.icon" color="#000" size="48rpx"></sl-icon>
        </view>
        <view class="label">{{ item.name }}</view>
        <div v-if="chargingFnDisabled && item.vip" class="vip-tag" @click.stop="showChargingPopup"></div>
        <div v-else-if="item.badge" class="badge">{{ item.badge > 99 ? '99+' : item.badge }}</div>
      </view>
    </view>

    <!-- 菜单 -->
    <view class="application-list">
      <u-sticky ref="sticky" bgColor="#f1f3f5">
        <sl-search v-model="keyword" clearabled placeholder="请输入应用名称"></sl-search>
        <view class="group" v-if="keyword">
          <div class="title">搜索结果</div>
          <div class="tips-text op-p-lg" v-if="searchApps.length === 0">暂无结果...</div>
          <div class="list">
            <div class="item" v-for="(appItem, index) in searchApps" :key="index">
              <AppItem
                :appItem="appItem"
                :isMoveSelect="moving === appItem.permission && movingType === 'search'"
                @handleLongTap="(e) => handleLongTap(e, appItem, 'search')"
              ></AppItem>
            </div>
          </div>
        </view>
      </u-sticky>
      <view class="group">
        <div class="title">我的常用</div>
        <div class="list">
          <div class="item" v-for="(appItem, index) in commonApps" :key="index">
            <AppItem
              :appItem="appItem"
              :isMoveSelect="moving === appItem.permission && movingType === 'common'"
              @handleLongTap="(e) => handleLongTap(e, appItem, 'common')"
            ></AppItem>
          </div>
        </div>
      </view>

      <div class="tips op-flex-y-center">
        <sl-icon name="tishi1" size="24rpx" color="#666"></sl-icon>
        <text class="tips-text">长按应用可添加到「我的常用」</text>
      </div>

      <view class="group" v-for="(group, gi) in appTree" :key="gi">
        <div :class="['title', `${group.iconColor}`]">{{ group.name }}</div>
        <div class="list">
          <div class="item" v-for="(appItem, ai) in group.children" :key="ai">
            <AppItem
              :appItem="appItem"
              :isMoveSelect="moving === appItem.permission && movingType === 'default'"
              @handleLongTap="(e) => handleLongTap(e, appItem, 'default')"
            ></AppItem>
          </div>
        </div>
      </view>

      <!-- 二维码模块 -->
      <view class="qrcode-container">
        <view class="qrcode-title">引流二维码</view>
        <view class="op-flex op-flex-xy-center">
          <view class="qrcode-item op-flex-1 op-text-center" v-if="ucMpCodeUrl">
            <view class="content" @click="handleImageModal('oppein')">
              <sl-image-custom width="100rpx" height="100rpx" bg-color="d8d8d8" :src="ucMpCodeUrl"></sl-image-custom>
            </view>
            <view class="name op-text-center">会员中心</view>
            <view class="open-mini-program" @click="handleOpenMp('oppein')">打开转发</view>
          </view>
          <view class="qrcode-item op-flex-1 op-text-center" v-if="iHomeMpCodeUrl">
            <view class="content" @click="handleImageModal('ouboli')">
              <sl-image-custom width="100rpx" height="100rpx" bg-color="d8d8d8" :src="iHomeMpCodeUrl"></sl-image-custom>
            </view>
            <view class="name op-text-center">欧铂丽门户</view>
            <view class="open-mini-program" @click="handleOpenMp('ouboli')">打开转发</view>
          </view>
          <view class="qrcode-item op-flex-1 op-text-center" v-if="oboniMpCodeUrl">
            <view class="content" @click="handleImageModal('ouboni')">
              <sl-image-custom width="100rpx" height="100rpx" bg-color="d8d8d8" :src="oboniMpCodeUrl"></sl-image-custom>
            </view>
            <view class="name op-text-center">欧铂尼甄选</view>
            <view class="open-mini-program" @click="handleOpenMp('ouboni')">打开转发</view>
          </view>
        </view>
      </view>
      <view class="group" v-if="setting.hiddenList.length > 0">
        <div class="title op-flex-y-center op-flex-between">
          <text>已隐藏的应用</text>
          <div class="op-flex-xy-center" @click="showHiddenList = !showHiddenList">
            <text class="toggle">{{ showHiddenList ? '隐藏' : '显示' }}</text>
            <u-icon :name="showHiddenList ? 'arrow-up' : 'arrow-down'" size="24rpx" color="#999"></u-icon>
          </div>
        </div>
        <div class="list" v-if="showHiddenList">
          <div class="item" v-for="(appItem, index) in hiddenApps" :key="index">
            <AppItem
              :appItem="appItem"
              :isMoveSelect="moving === appItem.permission && movingType === 'hidden'"
              @handleLongTap="(e) => handleLongTap(e, appItem, 'hidden')"
            ></AppItem>
          </div>
        </div>
      </view>
      <div v-if="moving && movingType" class="menu-mask" @click="moving = ''"></div>
      <div
        class="menu"
        v-if="moving && movingType"
        :style="{
          top: position.y > screenHeight / 2 ? 'unset' : `${position.y}px`,
          bottom: position.y > screenHeight / 2 ? `${screenHeight - position.y}px` : 'unset',
          left: position.x > screenWidth / 2 ? 'unset' : `${position.x}px`,
          right: position.x > screenWidth / 2 ? `${screenWidth - position.x}px` : 'unset'
        }"
      >
        <div
          class="menu-item op-flex-y-center op-flex-between"
          v-for="(menuItem, index) in longtapMenu"
          :key="index"
          @click="handleApplicationMove(menuItem.action)"
        >
          <text class="text">{{ menuItem.text }}</text>
          <u-icon :name="menuItem.icon" size="24rpx" color="#666"></u-icon>
        </div>
      </div>
    </view>
    <!-- 小程序码弹出窗 -->
    <u-modal :show="imageModalShow" :title="imageModalTitle" @confirm="imageModalShow = false">
      <template #default>
        <sl-image width="240rpx" height="240rpx" radius="8rpx" bg-color="d8d8d8" :src="imageModalUrl"></sl-image>
      </template>
    </u-modal>

    <!-- loading加载 -->
    <view class="loading-mask" v-if="loading">
      <sl-loading v-model="loading" text="正在加载..." backgroundColor="#fff" scale="0.8"></sl-loading>
    </view>

    <!-- 直播悬浮模块 -->
    <LiveBroadcastModule ref="liveBroadcastModuleRef"></LiveBroadcastModule>
    <ChargingPopup></ChargingPopup>
    <u-safe-bottom></u-safe-bottom>
    <sl-tabbar type="my"></sl-tabbar>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { handlePath, objectToQuery, handleShareCommonData, waitForUserInfo, isArray, isJSON } from '@/utils/tools'
import {
  DEFAULT_HEAD,
  OP_UC_MP_NAME,
  OP_UC_MP_APPID,
  OP_OBOLI_MP_NAME,
  OP_OBOLI_MP_APPID,
  OP_OBOLI_MP_HOME_PAGE,
  OP_OBONI_MP_NAME,
  OP_OBONI_MP_APPID,
  OP_OBONI_MP_HOME_PAGE,
  INTEGRAL_ICON
} from '@/utils/_var'

import env from '@/utils/env'
import AppItem from './components/application-list/item.vue'

import LiveBroadcastModule from '../home/components/live-broadcast-module'
import ChargingPopup from '@/pages/home/components/charging-popup' // 收费弹窗
export default {
  components: { AppItem, LiveBroadcastModule, ChargingPopup },
  data() {
    const { screenWidth, screenHeight } = uni.getSystemInfoSync()
    return {
      defaultHead: DEFAULT_HEAD,
      integralIcon: INTEGRAL_ICON,
      env: env,
      loading: true,
      // 图片弹窗
      imageModalShow: false,
      // 图片弹窗标题
      imageModalTitle: '',
      // 图片弹窗展示图片
      imageModalUrl: '',
      // 消费者小程序码
      ucMpCodeUrl: '',
      // 欧铂丽门户小程序码
      iHomeMpCodeUrl: '',
      // 欧铂尼甄选小程序码
      oboniMpCodeUrl: '',
      // 名片信息
      callingCardInfo: null,

      isReferral: false,
      // UC配置的菜单树
      menuTreeData: [],
      // 当前已激活角色模板
      applicationGroupList: [],
      applicationItemStyle: {
        margin: '16rpx',
        padding: '24rpx',
        'box-sizing': 'border-box',
        'background-color': '#fff',
        'border-radius': '12rpx'
      },
      noticeList: [
        { name: '消息', icon: 'xiaoxi1', routeName: 'announcement-list', tabIndex: 0, badge: 0, vip: true },
        { name: '通知公告', icon: 'tongzhigonggao2', routeName: 'announcement-list', tabIndex: 1, badge: 0 },
        { name: '收藏', icon: 'shoucang4', routeName: 'my-collection', vip: true },
        { name: '积分', icon: 'jifen', routeName: 'integral-get-use', vip: true },
        { name: '名片', icon: 'mingpian1', routeName: 'calling-card-preview', vip: true }
      ],
      screenWidth,
      screenHeight,
      keyword: '',
      moving: '',
      movingType: '',
      position: { x: 0, y: 0 },
      showHiddenList: false,
      setting: {
        applicationList: [],
        hiddenList: []
      },
      userLevel: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'chargingFnDisabled', 'permissionsTreeData', 'workPermissionsMapList', 'workNameMapList']),
    chargingObj() {
      return this.$store.state.user.chargingObj
    },
    isRenewal() {
      const expireDt = this.chargingObj.expireDt
      const oneDay = 24 * 60 * 60 * 1000
      return expireDt && expireDt - 30 * oneDay < new Date().getTime()
    },
    chargingExpireDt() {
      return !this.chargingFnDisabled && this.chargingObj.expireDt ? uni.$u.timeFormat(this.chargingObj.expireDt, 'yyyy-mm-dd') : ''
    },
    // 岗位信息
    positions() {
      if (this.userInfo?.positionTypeName) {
        return this.userInfo.positionTypeName
      }
      const positions = this.userInfo?.positionList || []
      return positions.length ? positions[0].name : ''
    },
    // 组织架构信息
    orgInfo() {
      const orgName = this?.userInfo?.orgName
      const departmentName = this?.userInfo?.departmentName
      const isRepeat = !!orgName === departmentName
      return `${orgName || ''}${!isRepeat ? (departmentName ? ' - ' + departmentName : '') : ''}`
    },
    // 登录用户所属营销线
    belongMarketClassifyList() {
      const belongMarketClassifyList = this?.userInfo?.belongMarketClassifyList || []
      return belongMarketClassifyList.reduce((prev, next) => {
        if (next?.belongMarketClassify && !prev.includes(next.belongMarketClassify)) {
          prev.push(next.belongMarketClassify)
        }
        return prev
      }, [])
    },
    // 欧铂丽、欧铂尼存在单独小程序，如果营销线唯一且为以上营销先，则不展示会员中心小程序
    otherMarketClassify() {
      const _marketClassify = this.belongMarketClassifyList
      return _marketClassify.length === 1 && (_marketClassify.includes('OB-OBL1') || _marketClassify.includes('OP-MM0'))
    },
    // 头像
    avatarSrc() {
      let avatarSrc = this.defaultHead
      if (this.callingCardInfo?.avatar) {
        avatarSrc = handlePath(this.callingCardInfo?.avatar)
      }
      return avatarSrc
    },
    appTree() {
      const tree = this.permissionsTreeData
        .filter((x) => x.isShow)
        .map((x) => {
          return {
            name: x.name,
            iconColor: x.iconColor,
            children: x.children.filter((y) => y.isShow && !this.setting.hiddenList.includes(y.permission))
          }
        })
        .filter((x) => x.children.length > 0)
      return tree
    },
    searchApps() {
      const keyword = this.keyword.trim()
      return !keyword
        ? []
        : Object.keys(this.workNameMapList)
            .filter((name) => name.indexOf(keyword) > -1)
            .map((name) => this.workNameMapList[name])
            .filter((x) => x.isShow)
    },
    commonApps() {
      return this.setting.applicationList.map((x) => this.workPermissionsMapList[x] || null).filter((x) => !!x && x.isShow)
    },
    hiddenApps() {
      return this.setting.hiddenList.map((x) => this.workPermissionsMapList[x] || null).filter((x) => !!x && x.isShow)
    },
    longtapMenu() {
      const addToCommon = { text: '添加到常用', icon: 'plus-circle', action: 'AddCommon' }
      const removeFromCommon = { text: '从常用中移除', icon: 'minus-circle', action: 'RemoveCommon' }
      const addToHidden = { text: '隐藏', icon: 'eye-off', action: 'AddHide' }
      const removeFromHidden = { text: '显示在列表', icon: 'eye', action: 'RemoveHide' }
      switch (this.movingType) {
        case 'common':
          return [removeFromCommon]
        case 'default':
          return [addToCommon, addToHidden]
        case 'hidden':
          return [addToCommon, removeFromHidden]
        case 'search':
          return [addToCommon]
        default:
          return []
      }
    }
  },
  methods: {
    ...mapActions(['getWorkUcPermissions']),
    showChargingPopup() {
      uni.$emit('showChargingPopup')
    },
    noticeJump(item) {
      this.$jumpTo({ name: item.routeName, params: { tabIndex: item?.tabIndex } })
    },
    // 未读消息
    async getUnreadMsg() {
      const { status, data } = await this.$http('announcement/getNewMessageCountByCondition', {
        receiverId: this.userInfo?.id,
        sysPlatformList: ['MTDS_SUPER_GUIDE', 'MTDS']
        // sysPlatform: 'MTDS_SUPER_GUIDE'
      })
      if (status) {
        this.noticeList[0].badge = data?.count
      }
    },
    // 未读公告
    async getUnreadBulletin() {
      const { status, data } = await this.$http('announcement/getUnreadBulletin', {})
      if (status) {
        this.noticeList[1].badge = data?.unReadCount || 0
      }
    },
    // 获取小程序二维码
    async initMpCode() {
      if (!this.callingCardInfo) {
        return
      }

      const _marketClassify = this.belongMarketClassifyList
      const otherMarketClassify =
        _marketClassify.length === 1 && (_marketClassify.includes('OB-OBL1') || _marketClassify.includes('OP-MM0'))
      const isOuboli = this.belongMarketClassifyList.includes('OB-OBL1')
      const isOuboni = this.belongMarketClassifyList.includes('OP-MM0')

      // 会员中心
      if (!otherMarketClassify || this.userInfo?.orgId === '1') {
        const { qrcodeUrl: ucMpCodeUrl } = await this.getQrCodeCreate({
          shareType: 'callingCard'
        })
        ucMpCodeUrl && (this.ucMpCodeUrl = handlePath(`/${ucMpCodeUrl}`, 100))
      }

      // 欧铂丽门户
      if (isOuboli || this.userInfo?.orgId === '1') {
        const { qrcodeUrl: iHomeMpCodeUrl } = await this.getQrCodeCreate({
          marketClassify: 'ouboli'
        })
        iHomeMpCodeUrl && (this.iHomeMpCodeUrl = handlePath(`/${iHomeMpCodeUrl}`, 100))
      }

      // 欧铂尼甄选
      if (isOuboni || this.userInfo?.orgId === '1') {
        const { qrcodeUrl: oboniMpCodeUrl } = await this.getQrCodeCreate({
          marketClassify: 'ouboni'
        })
        oboniMpCodeUrl && (this.oboniMpCodeUrl = handlePath(`/${oboniMpCodeUrl}`, 100))
      }
    },
    // 获取小程序二维码
    getQrCodeCreate(query = {}) {
      const isOboli = query?.marketClassify === 'ouboli'
      const isOboni = query?.marketClassify === 'ouboni'
      const shareData = handleShareCommonData(query, true, { isOboli, isOboni })
      const envVersion = env.envVersion.toLocaleUpperCase()

      let sharePage = 'pages/discover/Find'
      let _appId = OP_UC_MP_APPID
      if (isOboli) {
        _appId = OP_OBOLI_MP_APPID
        sharePage = OP_OBOLI_MP_HOME_PAGE
      } else if (isOboni) {
        _appId = OP_OBONI_MP_APPID
        sharePage = OP_OBONI_MP_HOME_PAGE
      }

      const originalScene = JSON.stringify(shareData)
      const data = {
        encrypt: true,
        appid: _appId,
        page: sharePage,
        originalScene,
        envVersion,
        width: 500,
        autoColor: false,
        isHyaline: true,
        lineColorR: '0',
        lineColorG: '100',
        lineColorB: '247'
        // lineColorR: '67',
        // lineColorG: '120',
        // lineColorB: '255'
      }
      return this.$http('common/qrCodeCreate', data).then((res) => {
        return res.data || { qrcodeUrl: '' }
      })
    },
    // 获取名片信息
    async getBizcard() {
      const { status, data } = await this.$http('callingCard/getBizcard', {})
      if (!status) {
        return
      }
      this.callingCardInfo = data || {}
    },
    async getReferralExists() {
      const { status, data } = await this.$http('user/getReferralExists', {
        advocateId: this.userInfo.id
      })
      if (!status) {
        return
      }
      this.isReferral = data
    },
    // 图片弹窗处理
    handleImageModal(type) {
      let show = true
      switch (type) {
        case 'oppein':
          this.imageModalTitle = OP_UC_MP_NAME
          this.imageModalUrl = this.ucMpCodeUrl
          break
        case 'ouboli':
          this.imageModalTitle = OP_OBOLI_MP_NAME
          this.imageModalUrl = this.iHomeMpCodeUrl
          break
        case 'ouboni':
          this.imageModalTitle = OP_OBONI_MP_NAME
          this.imageModalUrl = this.oboniMpCodeUrl
          break
        default:
          show = false
      }
      show && (this.imageModalShow = true)
    },
    // 点击二维码
    handleOpenMp(type) {
      let shareName = OP_UC_MP_NAME
      let _appId = OP_UC_MP_APPID
      let sharePage = '/pages/saleTool/pages-calling-card/calling-card-preview/index'
      let toApplication = ''
      const isOboli = type === 'ouboli',
        isOboni = type === 'ouboni'
      if (isOboli) {
        shareName = OP_OBOLI_MP_NAME
        _appId = OP_OBOLI_MP_APPID
        sharePage = OP_OBOLI_MP_HOME_PAGE
        toApplication = 'ihome-mp'
      } else if (isOboni) {
        shareName = OP_OBONI_MP_NAME
        _appId = OP_OBONI_MP_APPID
        sharePage = OP_OBONI_MP_HOME_PAGE
        toApplication = 'ouboni-mp'
      }
      const extraData = handleShareCommonData({ shareType: 'callingCard', toApplication }, false, { isOboli, isOboni })
      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c生成海报分享 跳转应用： ${shareName}`, consoleStyle)
      console.info(`%c生成海报分享 sharePage： ${sharePage}`, consoleStyle)
      console.info(`%c生成海报分享 extraData： ${objectToQuery(extraData)}`, consoleStyle)
      console.info(`%c生成海报分享 extraData： ${JSON.stringify(extraData)}`, consoleStyle)

      uni.navigateToMiniProgram({
        appId: _appId,
        path: sharePage,
        extraData,
        envVersion: env.envVersion,
        success: () => {},
        fail: () => {},
        complete: () => {}
      })
    },
    // 1699351342847328257
    // 982795168723763200
    async getUserLevel() {
      const { status, data } = await this.$http('user/pageFindByCriteria', { designerAccountId: this.userInfo.id })
      if (status && data) {
        this.userLevel = data.rank
      }
    },
    // 初始化滚动组件高度
    setSearchTop(retryTimes = 0) {
      //想要获取高度的元素名（class/id）
      const titleH = uni.createSelectorQuery().in(this).select('#head-container')
      // console.log('titleH', titleH)
      if (!titleH) {
        // 如没有找到元素，0.2秒后重试，最多重试3次
        if (retryTimes >= 3) {
          return
        }
        setTimeout(() => {
          this.setSearchTop(retryTimes + 1)
        }, 200)
        return
      }
      titleH
        .boundingClientRect((data) => {
          // this.$refs.ApplicationList && this.$refs.ApplicationList.setSearchTop(data?.bottom || 0)
          // console.log('titleH data', data)
          //计算高度：元素高度=窗口高度-元素距离顶部的距离（data.top）
          this.$refs.sticky.stickyTop = data?.bottom || 0
        })
        .exec()
    },
    // 菜单长按事件
    handleLongTap($event, appItem, type) {
      const touches = $event.touches[0] || $event.changedTouches[0] || null
      if (!touches) {
        return
      }
      this.position = { x: touches.clientX, y: touches.clientY }
      this.moving = appItem.permission
      this.movingType = type
    },
    hideMenu() {
      this.moving = ''
      this.movingType = ''
    },
    handleApplicationMove(type) {
      const permission = this.moving
      switch (type) {
        case 'AddCommon':
          // 清除已删除的菜单
          this.setting.applicationList = this.commonApps.map((x) => x.permission)
          // 菜单添加到常用列表
          if (this.setting.applicationList.includes(permission)) {
            return this.$Toast('常用列表已存在该应用')
          }
          if (this.setting.applicationList.length >= 10) {
            return this.$Toast('常用列表最多可添加10个功能')
          }
          this.setting.applicationList.push(permission)
          break
        case 'RemoveCommon':
          // 菜单移出常用列表
          this.setting.applicationList = this.setting.applicationList.filter((x) => x !== permission)
          break
        case 'AddHide':
          // 菜单添加到隐藏列表
          this.setting.hiddenList.push(permission)
          break
        case 'RemoveHide':
          // 菜单移出隐藏列表
          this.setting.hiddenList = this.setting.hiddenList.filter((x) => x !== permission)
          break
        default:
          break
      }
      this.savetUserColumnList()
      this.hideMenu()
    },
    // 读取常用菜单、隐藏菜单
    async getUserColumnList() {
      const { status, data } = await this.$http('user/selectUserColumnList', {
        platformType: 'SPTL',
        groupCode: 'sale-tool-common-apps'
      })
      if (!status) {
        return []
      }
      return isArray(data) ? data : []
    },
    // 保存菜单（常用、隐藏）
    async savetUserColumnList() {
      const { status, message } = await this.$http('user/saveUserColumn', {
        platformType: 'SPTL',
        viewType: 'quanbu',
        viewJson: JSON.stringify(this.setting),
        groupCode: 'sale-tool-common-apps',
        isDefault: true
      })
      if (!status) {
        this.$Toast(message || '保存失败，请稍后重试')
        return
      }
      this.$Toast('保存成功')
    },
    // 读取所有菜单
    async initApplicationList() {
      await this.getWorkUcPermissions()
      const list = await this.getUserColumnList()
      const quanbu = list.find((x) => x.viewType === 'quanbu') || list[0] || null
      const jsonStr = quanbu?.viewJson || '{}'
      const setting = isJSON(jsonStr) ? JSON.parse(jsonStr) : {}
      this.setting.applicationList = (setting.applicationList || []).slice(0, 10)
      this.setting.hiddenList = setting.hiddenList || []
      if (!this.setting.applicationList.length) {
        this.setting.applicationList = [
          // 首次默认用户常用应用：集团产品库、配套产品、优惠宝
          'sale-tool-frontend/group-product-library',
          'sale-tool/product',
          'sale-tool-frontend/activity',
          'sale-tool-frontend/TIMS-anzhuangdaka' // 安装打卡-功能入口跳转TIMS安装小程序
        ]
      }
    }
  },
  async onShow() {
    await waitForUserInfo()
    this.getUnreadMsg()
    this.getUnreadBulletin()
    this.$nextTick(() => {
      // this.$refs.ApplicationList && this.$refs.ApplicationList.init()
      this.initApplicationList()
      this.setSearchTop()
    })
  },
  async onLoad() {
    uni.hideTabBar({ animation: false })
    await waitForUserInfo()
    this.getUserLevel()
    await this.getBizcard()
    await this.getReferralExists()
    this.initMpCode()
    this.loading = false
  },
  onPageScroll() {
    this.hideMenu()
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
</style>
<style lang="scss" scoped>
.op-my-container {
  padding-bottom: 50px;
}
.head-container {
  width: 100%;
  padding-bottom: 28rpx;

  &-bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 268rpx;
    background-image: url('https://mtdsosscdn.oppein.com/MTDS/sale-tool-frontend/images/my/head-bg-2024.png');
    background-repeat: no-repeat;
    background-position: top center;
    background-size: contain;
    // z-index: -1;
  }
  .avatar-box {
    margin-right: 24rpx;
    position: relative;
    padding: 16rpx 0;
    .avatar {
      width: 130rpx;
      height: 130rpx;
      border-radius: 50%;
      border: 4rpx solid transparent;
      box-sizing: content-box;
      overflow: hidden;
      &.vip-bg {
        border-color: #ffce43;
      }
    }
    .vip-logo {
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translate(-50%, 0);
      background-image: url('https://mtdsosscdn.oppein.com/MTDS/sale-tool-frontend/images/my/vip-tap.png');
      background-repeat: no-repeat;
      background-position: center;
      background-size: contain;
      // padding: 20rpx;
      width: 59rpx;
      height: 40rpx;
    }
    .referral-logo {
      position: absolute;
      top: 0;
      left: 50%;
      transform: translate(-50%, 0);
      background-image: url('https://mtdsosscdn.oppein.com/MTDS/sale-tool-frontend/images/my/sign-tuijanguan.png');
      background-repeat: no-repeat;
      background-position: center;
      background-size: contain;
      // padding: 20rpx;
      width: 59rpx;
      height: 40rpx;
    }
  }
  .title {
    padding: 88rpx 36rpx 0;
    line-height: 88rpx;
    color: #2b2d33;
    font-family: PingFangSC-Medium;
    font-size: 40rpx;
    font-weight: 500;
    text-align: left;
  }
  .info {
    padding: 24rpx 36rpx 0 12rpx;
    position: relative;
    z-index: 2;
  }
  .name-line {
    margin-bottom: 10rpx;
  }
  .my-name {
    color: #333;
    font-size: 32rpx;
    font-weight: 500;
    font-family: PingFangSC-Medium;
    line-height: 45rpx;
  }
  .my-positions,
  .my-level {
    line-height: 38rpx;
    max-width: 200rpx;
    padding: 0 12rpx;
    color: #fff;
    margin-left: 20rpx;
    font-size: 24rpx;
    border-radius: 8rpx;
    font-weight: 400;
    min-width: 72rpx;
    text-align: center;
  }
  .my-positions {
    background-image: linear-gradient(90deg, #43c2ff 0%, #4378ff 100%);
  }
  .my-level {
    background-image: linear-gradient(90deg, #ffce43 0%, #d8ab2d 100%);
  }
  .desc {
    color: #666;
    font-size: 22rpx;
    font-weight: 400;
    line-height: 37rpx;
    .icon {
      width: 33rpx;
    }
  }
}
.time-notify {
  margin: 0 24rpx -36rpx;
  height: 110rpx;
  padding: 0 10rpx 36rpx 75rpx;
  box-sizing: border-box;
  // background-color: #fff;
  border-radius: 12rpx;
  background-image: url('https://mtdsosscdn.oppein.com/MTDS/sale-tool-frontend/images/my/vip-bg.png');
  background-repeat: no-repeat;
  background-position: top center;
  background-size: cover;
  .tips {
    font-size: 24rpx;
    color: #764d14;
  }
  .btn {
    width: 144rpx;
    line-height: 50rpx;
    background-image: linear-gradient(90deg, #e49c40 0%, #9b6819 100%);
    border: 2rpx solid #ffc85af0;
    border-radius: 25rpx;
    font-size: 24rpx;
    color: #fff3e2;
    text-align: center;
  }
}
.collect-container {
  margin: 0 24rpx;
  padding: 24rpx;
  box-sizing: border-box;
  background-color: #fff;
  border-radius: 12rpx;
  .item + .item {
    margin-left: 16rpx;
  }
  .label {
    text-align: center;
    font-size: 28rpx;
    color: #333333;
    margin-top: 10rpx;
    height: 48rpx;
    line-height: 48rpx;
    font-weight: 400;
    font-family: PingFangSC-Regular;
  }
  .badge {
    position: absolute;
    top: -8rpx;
    right: 0;
    padding: 0 10rpx;
    height: 28rpx;
    line-height: 28rpx;
    background-color: #ff3141;
    color: #fff;
    border-radius: 14rpx;
    font-size: 18rpx;
  }
}
.qrcode {
  &-container {
    margin: 24rpx;
    background-color: #fff;
    border-radius: 12rpx;
  }
  &-title {
    font-family: PingFangSC-Medium;
    font-size: 32rpx;
    font-weight: 500;
    color: #333333;
    padding: 24rpx;
    margin-bottom: 12rpx;
  }
  &-item {
    padding-bottom: 36rpx;
    .content {
      width: 100rpx;
      height: 100rpx;
      padding: 15rpx;
      border-radius: 50%;
      background: #ecf5ff;
      box-sizing: content-box;
      margin: auto;
    }
    .name {
      font-size: 28rpx;
      font-weight: 400;
      color: #000;
      margin-top: 12rpx;
      margin-bottom: 20rpx;
    }
    /deep/ .u-button--small {
      width: 124rpx;
    }
    .open-mini-program {
      background-color: #4378ff;
      color: #fff;
      font-size: 24rpx;
      line-height: 52rpx;
      border-radius: 30rpx;
      text-align: center;
      margin: 0 auto;
      display: inline-block;
      padding: 0 24rpx;
    }
  }
}

.loading-mask {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  background-color: #fff;
  z-index: 99;
}

.application-list {
  /* width: 100%; */
  /* overflow: hidden; */
  .tips {
    margin-left: 24rpx;
    margin-bottom: 24rpx;
  }
  .tips-text {
    line-height: 33rpx;
    font-size: 24rpx;
    color: #666;
    margin-left: 8rpx;
  }
  .group {
    margin: 0 24rpx;
    background-color: #fff;
    border-radius: 12rpx;
    padding-bottom: 16rpx;
    margin-bottom: 24rpx;
  }
  .title {
    color: #333;
    font-weight: 500;
    font-family: PingFangSC-Medium;
    font-size: 32rpx;
    line-height: 48rpx;
    padding: 24rpx 24rpx 14rpx;
    border-radius: 12rpx 12rpx 0 0;
    .toggle {
      font-size: 24rpx;
      color: #999;
      margin-right: 8rpx;
    }
    &.green {
      background-image: linear-gradient(180deg, #f1fff8 0%, #ffffff 100%);
    }
    &.orange {
      background-image: linear-gradient(180deg, #fff9f2 0%, #ffffff 100%);
    }
    &.lightblue {
      background-image: linear-gradient(180deg, #effbff 0%, #ffffff 100%);
    }
    &.red {
      background-image: linear-gradient(180deg, #fff7f4 0%, #ffffff 100%);
    }
    &.blue {
      background-image: linear-gradient(180deg, #ebf1ff 0%, #ffffff 100%);
    }
  }
  .list {
    display: flex;
    flex-wrap: wrap;
  }
  .item {
    width: 20%;
    margin-bottom: 14rpx;
  }
  .menu-mask {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 971;
  }
  .menu {
    position: fixed;
    z-index: 972;
    width: 300rpx;
    line-height: 98rpx;
    border-radius: 16rpx;
    background-color: #fff;
    overflow: hidden;
    box-shadow: 0 4rpx 12rpx 0 rgba(0, 0, 0, 0.12);
    .menu-item {
      display: flex;
      align-items: center;
      padding: 0 24rpx;
      font-size: 28rpx;
      color: #333;
      &:not(:last-child) {
        border-bottom: 1px solid #f0f0f0;
      }
      &:active {
        background-color: #f0f0f0;
      }
    }
  }
}
</style>
