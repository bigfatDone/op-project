<template>
  <view>
    <sl-scroll-page
      :loading="loading"
      :list="dataList"
      :total="total"
      @reachBottom="reachBottom"
      :customStyle="scrollPageCustomStyle"
      :emptyText="topTabsList.length > 0 ? '暂时没有数据' : '暂无权限查看相应模块'"
    >
      <view slot="head">
        <sl-navbar :showSearchBtn="false"></sl-navbar>
        <view v-show="topTabsList.length > 1" class="top-tabs">
          <sl-u-tabs
            :list="topTabsList"
            keyName="name"
            lineWidth="30rpx"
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
            :scrollable="false"
            :current="topChecked"
            @change="changeTopTabs"
          ></sl-u-tabs>
        </view>
        <div id="page-tab"></div>
        <template v-if="curTopTabsType === 'promotion'">
          <sl-image-custom mode="widthFix" width="100%" :src="bannerSrc"></sl-image-custom>
          <view class="search-bar">
            <sl-search class="search" v-model="params.activityName" placeholder="请输入活动名称" @onSearch="handleSearch"></sl-search>
            <view class="operate-tips-btn" @click="onGotoOperateTips">操作指引</view>
          </view>
          <view class="op-bg-fff op-m-b-20 op-p-b-10">
            <u-tabs
              :list="tabsList"
              :scrollable="false"
              :current="current"
              :activeStyle="{ color: '#F58E18' }"
              lineColor="#F58E18"
              @change="tabClick"
            ></u-tabs>
          </view>
        </template>
      </view>
      <view slot="content" class="page-content">
        <template v-if="topTabsList.length > 0">
          <template v-if="curTopTabsType === 'promotion'">
            <view class="op-p-20 op-m-b-20 op-m-l-20 op-m-r-20 op-bg-fff activity_item" v-for="(item, index) in dataList" :key="index">
              <view class="op-flex op-m-b-20" @click="gotoAdmin(item)">
                <view class="op-flex-start op-m-r-20 activity_item-image">
                  <view class="activity_item-image-type">{{ activityTypeList[item.type] }}</view>
                  <sl-image-custom
                    width="160rpx"
                    height="160rpx"
                    radius="8rpx"
                    :setBgColor="false"
                    :src="handleImgFn(item.activityCarouselPicture)"
                    mode="aspectFill"
                  ></sl-image-custom>
                </view>
                <view class="op-width-100 op-font-24">
                  <view class="op-flex">
                    <view class="op-flex-1 activity_item-name">{{ item.name }}</view>
                    <view v-if="item.published" class="op-flex-end op-text-right op-font-24 employee_platform">员工后台 &gt;</view>
                  </view>
                  <view class="op-m-t-20 op-color-999">
                    <span>
                      起止日期：{{ formatDate(item.startTime, 'yyyy-MM-dd') || '' }}-{{ formatDate(item.endTime, 'yyyy-MM-dd') || '' }}
                    </span>
                  </view>
                  <view class="op-m-t-20 op-color-999" @click.stop="$copyText(item.id)">
                    <span>活动ID：{{ item.id }}</span>
                    <view class="op-m-l-20 copy_button">复制</view>
                  </view>
                </view>
              </view>
              <view style="margin-right: -24rpx">
                <!-- sourceType=0是电脑端创建的活动不需要编辑按钮 -->
                <view
                  class="activity_item-button"
                  @click="jumpHandle(item.id, true)"
                  v-if="item.sourceType !== 0 && buttonPermission('编辑', item)"
                >
                  编辑
                </view>
                <view class="activity_item-button" @click="customerLink(item)">客户链接</view>
                <view class="activity_item-button" @click="toShare(item)">分享</view>
                <view class="activity_item-button" v-if="!item.published && buttonPermission('发布', item)" @click="releaseActivity(item)">
                  发布
                </view>
                <view class="activity_item-button" v-if="item.moreChoices.length" @click="moreHandleFn(item)">更多</view>
              </view>
            </view>
          </template>
          <template v-else>
            <view class="op-p-t-20 op-m-l-20 op-m-r-20">
              <view v-for="(item, index) in dataList" :key="index" class="policy-item" @click="toPolicyDetail(item)">
                <sl-image-custom width="100%" mode="widthFix" :radius="0" :src="item.coverImage"></sl-image-custom>
                <view class="policy-item-info">
                  <view class="policy-item-title">
                    {{ item.title }}
                  </view>
                  <view class="policy-item-sub-title">
                    {{ item.subtitle }}
                  </view>
                </view>
              </view>
            </view>
          </template>
        </template>
      </view>
      <view slot="foot">
        <view v-if="curTopTabsType === 'promotion'" class="op-bg-fff create_button">
          <view class="op-color-fff op-text-center op-p-20 create_button-icon" @click="addActivity">
            <view class="op-flex op-flex-xy-center">
              <u-icon
                name="plus"
                color="#ffffff"
                size="30"
                label="创建活动"
                labelPos="right"
                labelSize="36rpx"
                labelColor="#ffffff"
                space="5"
              ></u-icon>
            </view>
          </view>
        </view>
      </view>
    </sl-scroll-page>

    <u-action-sheet
      :actions="moreChoicesList"
      :show="showMore"
      :closeOnClickAction="true"
      :safeAreaInsetBottom="true"
      :closeOnClickOverlay="false"
      cancelText="取消"
      @select="selectHandle"
      @close="showMore = false"
    ></u-action-sheet>

    <u-popup :show="showTemplateList" mode="bottom" :round="12" closeable @close="showTemplateList = false">
      <view class="templateListTitle">选择活动模板</view>
      <view class="op-flex op-p-b-20 op-m-b-20">
        <view class="op-flex-start template-tab-name">选择玩法</view>
        <view class="op-flex-1">
          <view
            class="playWay-button op-m-l-20"
            :class="playWayActive === playWay.value ? 'playWay-button-active' : ''"
            v-for="(playWay, pIndex) in playWayList"
            :key="pIndex"
            @click="playWayChange(playWay.value)"
          >
            {{ playWay.label }}
          </view>
        </view>
      </view>
      <sl-scroll-page :loading="loading" :list="templateList" :total="templateList.length" :scroll-y="true" class="template-list">
        <template #content>
          <view class="op-m-t-lg temp-item" v-for="(temp, tempIndex) in templateList" :key="tempIndex">
            <view class="op-m-l-lg op-m-b-lg temp-item-name">{{ temp.marketName }}</view>
            <view
              class="op-m-b-lg op-m-l-lg op-m-r-lg op-p-lg op-bg-fff temp-item-list"
              v-for="(list, listIndex) in temp.list"
              :key="listIndex"
            >
              <view class="op-flex-xy-center">
                <sl-image-custom
                  width="160rpx"
                  height="160rpx"
                  radius="16rpx"
                  :setBgColor="false"
                  :src="handleTempImgFn(list.activityCarouselPicture)"
                  mode="aspectFill"
                ></sl-image-custom>
                <view class="op-flex-1 op-m-l-lg">
                  <view class="op-flex temp-item-list-name">
                    <view>{{ list.activityName }}</view>
                    <view class="op-m-l-base">
                      <CustomButton
                        width="176rpx"
                        height="60rpx"
                        radius="32rpx"
                        background="#F19048"
                        font-size="28rpx"
                        @onClick="createActivity(list)"
                      >
                        创建活动
                      </CustomButton>
                    </view>
                  </view>
                  <view class="op-flex temp-item-list-number op-m-t-lg">
                    <view>模版使用次数：{{ list.referenceNumber }}</view>
                    <view v-if="list.activityTemplateMaterial.length" class="temp-item-list-downloadText" @click="downLoadTempFiles(list)">
                      下载活动物料
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </template>
      </sl-scroll-page>
    </u-popup>
    <u-popup :show="showDownLoad" mode="center" :overlayStyle="{ 'z-index': 10075 }" closeable @close="showDownLoad = false">
      <DownLoadTemplateMaterial
        :downLoadInfo="currentDownLoadInfo"
        :imgAddr="imgNoCdn"
        @close="showDownLoad = false"
      ></DownLoadTemplateMaterial>
    </u-popup>

    <!-- 分享 -->
    <SharePopup
      biType="activity"
      ref="SharePopup"
      :timelineIsShow="true"
      :posterIsCustom="true"
      :shareData="shareData"
      @openPoster="jumpToChooseList"
    ></SharePopup>
    <sl-b-charging-mask :top="chargingMaskTop"></sl-b-charging-mask>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate, handlePath } from '@/utils/tools'
import { diffTimes } from '../static/tools'
import {
  getUserInfo,
  businessUserSignup,
  getActivityAndUserInfo,
  isOboli,
  isOboni,
  checkSubscribe,
  sourceChannelGenerate
} from '@/pages-activity/static/index'
import DownLoadTemplateMaterial from '../components/DownLoadTemplateMaterial.vue'
import { Alert, Confirm } from '@/utils/dialog'
import env from '@/utils/env'
import CustomButton from '../components/CustomButton.vue'
import SharePopup from '../../root-components/share-popup'
import userCenterActivity from '../static/userCenterActivity'
import { OP_UC_MP_APPID, OP_OBOLI_MP_APPID, OP_OBONI_MP_APPID } from '@/utils/_var'
export default {
  components: { SharePopup, CustomButton, DownLoadTemplateMaterial },
  mixins: [userCenterActivity],
  data() {
    return {
      loading: 'loading',
      bannerSrc: 'oppeinAI/32lovehome/promotionTools/brand/activity-list-top-banner.jpg',
      showMore: false,
      orgAccountRoleType: '',
      activityType: {
        COUNTRYACTIVITY: 0,
        AREAACTIVITY: 2,
        LOCALACTIVITY: 4,
        LOCALALLIANCEACTIVITY: 5
      },
      activityTypeList: {
        0: '全国活动',
        2: '区域活动',
        4: '本地活动',
        5: '本地联盟'
      },
      moreChoices: 'going',
      moreChoicesList: [],
      moreConfig: {
        draft: [{ name: '删除', value: 'delete' }],
        notStart: [
          { name: '邀请员工注册', value: 'invite' },
          { name: '下载物料', value: 'download', filter: (act) => act.copyType === 1 }
        ],
        going: [
          { name: '邀请员工注册', value: 'invite' },
          { name: '下载物料', value: 'download', filter: (act) => act.copyType === 1 },
          {
            name: '结束活动',
            value: 'finish',
            filter: (act) => act.creatorId === this.userInfo.id || ['SUPER_MANAGER', 'ORG_MANAGER'].includes(act.dataAuthorityRole)
          }
        ],
        finished: []
      },
      currentItem: null,
      tabsList: [
        {
          name: '草稿',
          code: 'draft',
          value: 3
        },
        {
          name: '未开始',
          code: 'notStart',
          value: 0
        },
        {
          name: '进行中',
          code: 'going',
          value: 1
        },
        {
          name: '已结束',
          code: 'finished',
          value: 2
        }
      ],
      current: 2,
      params: {
        activityName: '',
        ucUserId: '',
        orgId: '',
        mobile: '',
        status: 1,
        pageNo: 1,
        pageSize: 20,
        userId: ''
      },
      dataList: [],
      total: 0,
      showTemplateList: false,
      playWayList: [
        {
          label: '售卡',
          value: '3'
        },
        {
          label: '报名',
          value: '2'
        },
        {
          label: '领券',
          value: '8'
        }
      ],
      templateList: [],
      lineTree: [],
      playWayActive: '3',
      showDownLoad: false,
      currentDownLoadInfo: {
        activityTemplateMaterial: [],
        activityTemplateName: ''
      },
      shareData: {},
      pageLoaded: false,
      mcsList: [],
      catalogId: '',
      topTabsList: [],
      topChecked: 0,
      policyParams: {
        articleStatus: 'published',
        searchType: 'mtds_superguide',
        sortList: [
          {
            col: 'is_top',
            desc: true
          },
          {
            col: 'publish_dt',
            desc: true
          }
        ],
        catalogId: '',
        pageNo: 1,
        pageSize: 10
      },
      chargingMaskTop: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'accountList', 'activityUser']),
    isTeacher() {
      return this.orgAccountRoleType && this.orgAccountRoleType === 'MTDS_SRYHB_TEACHER'
    },
    isAllRoles() {
      return this.orgAccountRoleType && this.orgAccountRoleType === 'AII-ROLES'
    },
    isSuperAdmin() {
      return this.orgAccountRoleType && this.orgAccountRoleType === 'MTDS_GROUP_SRYHB_SUPER_ADMIN'
    },
    isOrgAdmin() {
      return this.orgAccountRoleType && this.orgAccountRoleType === 'MTDS_SRYHB_ADMIN'
    },
    currentActivity() {
      // return this.$basic.activity
      return {}
    },
    // 是否已登录
    isLogined() {
      return this.userInfo && this.userInfo?.id
    },
    curTopTabsType() {
      return this.topTabsList.length ? this.topTabsList[this.topChecked].code : ''
    },
    scrollPageCustomStyle() {
      return this.curTopTabsType === 'promotion' ? 'margin-bottom: 140rpx' : ''
    }
  },
  watch: {
    isLogined: {
      immediate: true,
      deep: true,
      handler: async function (value) {
        if (value && !this.pageLoaded) {
          this.pageInit()
        }
      }
    }
  },
  methods: {
    ...mapActions(['userInfoInit']),
    formatDate,
    handleImgFn(banner) {
      const url = banner && banner.length ? banner[0].url : ''
      return handlePath(url, null, false)
    },
    handleTempImgFn(imgList) {
      const url = imgList && imgList.length ? imgList[0]?.url : ''
      return handlePath(url, 200, false)
    },
    isShowEdit(status) {
      return true
    },
    async getPagePermission(type) {
      const typeMap = {
        promotion: 'sale-tool-frontend/activity',
        policy: 'sale-tool-frontend/activity-policy'
      }
      const { data } = await this.$http('common/ucMenuList', {
        menuPermission: typeMap[type]
      })
      return !!(data && data.length)
    },
    buttonPermission(buttonName, row) {
      let isAllow = false
      const { authorityRoleEnum, type, creatorId } = row
      // 活动结束大于7天不能编辑
      if (buttonName === '编辑' && this.current === 3 && diffTimes(row.endTime) >= 7) {
        return false
      }
      if (creatorId === this.userInfo.id) {
        return true
      }
      if (this.isSuperAdmin) {
        return true
      }
      if (['编辑', '结束'].includes(buttonName)) {
        // 集团老师或者集团通用角色且为超管，或本地活动、本地联盟的经管有编辑权限
        if (this.isTeacher || this.isAllRoles) {
          if (['SUPER_MANAGER'].includes(authorityRoleEnum)) {
            isAllow = true
          }
          if (
            ['ORG_MANAGER'].includes(authorityRoleEnum) &&
            [this.activityType['LOCALACTIVITY'], this.activityType['LOCALALLIANCEACTIVITY']].includes(type)
          ) {
            isAllow = true
          }
        }

        // 商场管理员且为超管，或本地活动、本地联盟的经管有编辑权限
        if (this.isOrgAdmin) {
          if (['SUPER_MANAGER'].includes(authorityRoleEnum)) {
            isAllow = true
          }
          if (
            ['ORG_MANAGER'].includes(authorityRoleEnum) &&
            [this.activityType['LOCALACTIVITY'], this.activityType['LOCALALLIANCEACTIVITY']].includes(type)
          ) {
            isAllow = true
          }
        }
      } else if (buttonName === '发布') {
        // 集团老师、商场管理员、或者集团通用角色，且为超管
        if ((this.isTeacher || this.isOrgAdmin || this.isAllRoles) && ['SUPER_MANAGER'].includes(authorityRoleEnum)) {
          isAllow = true
        }
      } else if (buttonName === '删除') {
        // 集团老师、商场管理员、或者集团通用角色，且为超管
        if ((this.isTeacher || this.isOrgAdmin || this.isAllRoles) && ['SUPER_MANAGER'].includes(authorityRoleEnum)) {
          isAllow = true
        }
      }
      return isAllow
    },
    async createActivity(item) {
      if (!this.userInfo?.id) {
        return this.$Toast('没有获取到当前mtds账号信息')
      }
      const params = {
        activityId: item.activityId,
        ucUserId: this.userInfo.id,
        sourceType: 1
      }
      const { status, data } = await this.$http('activity/initActivityByTemplate', params)
      if (!status) {
        return
      }
      this.jumpHandle(data, false)
      this.showTemplateList = false
      // this.$jumpTo({ name: 'create-activity', params: { activityId: data, fromAccountList: true, isEdit: false } })
    },
    jumpHandle(activityId, isEdit) {
      this.$jumpTo({ name: 'create-activity', params: { activityId: activityId, fromAccountList: true, isEdit: isEdit } })
    },
    async addActivity() {
      this.showTemplateList = true
      this.loading = true
      await this.getLineTreeList()
      await this.getActivityTemplateList()
      this.loading = false
    },
    downLoadTempFiles(item) {
      this.currentDownLoadInfo.activityTemplateMaterial = item.activityTemplateMaterial
      this.currentDownLoadInfo.activityTemplateName = item.activityTemplateName || ''
      this.showDownLoad = true
    },
    async playWayChange(value) {
      if (this.loading) {
        return
      }
      this.playWayActive = value
      this.templateList = []
      this.loading = true
      await this.getActivityTemplateList()
      this.loading = false
    },
    async getLineTreeList() {
      this.lineTree = [
        { name: '橱衣活动模板', code: 'category_chuyi' },
        { name: '集成厨房活动模板', code: 'category_jichengchufang' },
        { name: '欧铂丽活动模板', code: 'category_oboli' },
        { name: '欧铂尼活动模板', code: 'category_oboni' },
        { name: '卫浴活动模板', code: 'category_weiyu' },
        { name: '铂尼思活动模板', code: 'category_baunis' },
        { name: '整装大家居活动模板', code: 'category_bigfamily' },
        { name: '软装活动模板', code: 'category_qiangshi' }
      ]
    },
    async getActivityTemplateList() {
      const params = {
        orgId: this.userInfo?.orgId,
        releaseChannel: 1,
        ucUserId: this.userInfo.id,
        activityPlay: this.playWayActive
      }
      const options = {
        hasToast: true,
        loading: 'loading',
        headers: {
          UserId: this.userInfo?.id
        }
      }
      const { status, message, data } = await this.$http('activity/getActivityTemplateList', params, options)
      if (!status) {
        return this.$Toast(message)
      }
      if (status && data) {
        const arr = []
        for (const key in data) {
          let marketName = this.lineTree.find((item) => item.code === key)
          marketName = marketName ? marketName.name : '暂无'
          const list = data[key].filter((r) => {
            const releaseChannel = JSON.parse(r.releaseChannel)
            return releaseChannel.includes(1)
          })
          if (list.length) {
            arr.push({
              marketName,
              list
            })
          }
        }
        this.templateList = arr
      }
    },
    async getOrgAccountRoleType() {
      const { status, data } = await this.$http('activity/getOrgAccountRoleType', { ucUserId: this.userInfo.id })
      if (status && data) {
        this.orgAccountRoleType = data
      }
    },
    tabClick(tab) {
      this.moreChoices = tab.code
      this.params.status = tab.value
      this.dataList = []
      this.getPageList(1)
    },
    openEmbeddedMiniProgram(options) {
      if (uni.openEmbeddedMiniProgram) {
        uni.openEmbeddedMiniProgram(options)
      } else if (uni.navigateToMiniProgram) {
        uni.navigateToMiniProgram(options)
      } else {
        Alert('当前微信版本过低，无法使用该功能，请升级到最新微信版本后重试。')
      }
    },
    async customerLink(item) {
      this.$showLoading('获取活动信息...')
      const isOboliRes = await isOboli(item.id)
      const isOboniRes = await isOboni(item.id)
      let appId = OP_UC_MP_APPID
      if (isOboliRes) {
        appId = OP_OBOLI_MP_APPID
      }
      if (isOboniRes) {
        appId = OP_OBONI_MP_APPID
      }
      this.$hideLoading()
      this.openEmbeddedMiniProgram({
        appId,
        path: isOboniRes ? `/pages-promo/home?aid=${item.id}&sc=3` : `/pages/promo/home?aid=${item.id}&sc=3`,
        envVersion: env.envVersion,
        success: () => {},
        fail: (error) => {
          console.error('openEmbeddedMiniProgram', error)
          this.$Toast('小程序打开失败')
        }
      })
    },
    async toShare(item) {
      this.$showLoading('获取活动信息...')
      setTimeout(() => {
        this.$hideLoading()
      }, 1000)
      // 不存在活动登录信息，走原优惠宝内品牌登录注册。（搜索：内品牌）
      if (!item.activitySignupInfoVO) {
        const status = await businessUserSignup(item.id)
        if (!status) {
          return
        }
      }
      const infoStatus = await getActivityAndUserInfo(item.id)
      if (!infoStatus) {
        return
      }
      const isOboliRes = await isOboli(item.id)
      const isOboniRes = await isOboni(item.id)
      this.shareData = {
        shareType: 'activity',
        isOboli: isOboliRes ? 'yes' : '',
        isOboni: isOboniRes ? 'yes' : '',
        aid: item.id,
        sid: this.activityUser.userActivityAccount.id,
        title: item?.name,
        mtdsUserId: this.userInfo?.id,
        sourceChannel: await sourceChannelGenerate()
      }
      this.$refs.SharePopup.show()
    },
    jumpToChooseList() {
      this.$jumpTo({ name: 'activity-admin-QrcodeSpreadPosterList', params: { activityId: this.shareData.aid } })
    },
    async releaseActivity(item) {
      if (!item.id) {
        return this.$Toast('发布失败，没有活动id')
      }
      const params = {
        activityId: item.id,
        adjustDate: true,
        sourceType: 1
      }
      const { status, message } = await this.$http('activity/publicActivity', params, {
        headers: {
          ActivityId: item.id,
          UserId: this.userInfo.id,
          'Sr-AppUserId': this.activityUser.appUser.id
        }
      })
      if (!status) {
        return this.$Toast(message)
      }
      this.$Toast('发布成功')
      this.getPageList()
    },
    async selectHandle({ name, value }) {
      const handlerFn = (api, params) => {
        if (!params.activityId) {
          return this.$Toast('活动id不存在')
        }
        uni.showModal({
          title: '温馨提示',
          content: `是否确认${name}`,
          showCancel: true,
          success: async (res) => {
            if (res && res.confirm) {
              const { status, message } = await this.$http(api, params, {
                headers: {
                  ActivityId: params.activityId,
                  UserId: this.userInfo.id,
                  'Sr-AppUserId': this.activityUser.appUser.id
                }
              })
              if (!status) {
                return this.$Toast(message)
              }
              this.showMore = false
              this.$Toast(message)
              this.getPageList(1)
            } else if (res.cancel) {
              return
            }
          }
        })
      }
      switch (value) {
        case 'invite':
          this.$store.commit('setActivityDetail', this.currentItem)
          this.$jumpTo({ name: 'staff-poster', params: { activityId: this.currentItem.id } })
          break
        case 'download':
          if (!this.currentItem?.activityTemplateMaterial) {
            this.$Toast('暂无可下载物料')
          } else {
            this.downLoadTempFiles(this.currentItem)
          }
          break
        case 'finish':
          handlerFn('activity/finishActivity', { activityId: this.currentItem.id })
          break
        case 'delete':
          handlerFn('activity/deleteActivity', { activityId: this.currentItem.id })
          break
        default:
          break
      }
    },
    moreHandleFn(item) {
      this.currentItem = item
      this.moreChoicesList = item.moreChoices
      this.showMore = true
    },
    handleSearch() {
      this.getPageList(1)
    },
    reachBottom() {
      if (this.total > this.dataList.length) {
        if (this.curTopTabsType === 'promotion') {
          this.getPageList(this.params.pageNo + 1)
        } else {
          this.getPolicyList(this.policyParams.pageNo + 1)
        }
      }
    },
    async getUserInfo() {
      await getUserInfo()
      this.params.userId = this.activityUser?.user?.id
      if (await checkSubscribe()) {
        this.params.userId && (await this.getPageList(1))
      }
    },
    async getPageList(pageNo = 1) {
      if (!this.params.ucUserId) {
        this.$Toast('用户数据加载中')
        return
      }
      if (pageNo === 1) {
        this.dataList = []
      }
      this.loading = 'loading'
      this.params.pageNo = pageNo
      this.tabsList.forEach((item) => (item.disabled = true))
      const { status, message, data } = await this.$http('activity/getBusinessUserAvailableActivityList', this.params)
      this.tabsList.forEach((item) => (item.disabled = false))
      if (!status) {
        this.loading = 'error'
        return this.$Toast(message)
      }
      const list = data.records.map((x) => ({
        ...x,
        moreChoices: this.moreConfig[this.moreChoices].filter((y) => !y.filter || y.filter(x))
      }))
      this.dataList = this.dataList.concat(list)
      this.total = data.total
      this.loading = 'success'
    },
    async gotoAdmin(item) {
      if (!item.published) {
        return // 未发布不允许进入
      }
      this.$showLoading('获取活动信息...')
      setTimeout(() => {
        this.$hideLoading()
      }, 1000)
      // 不存在活动登录信息，走原优惠宝内品牌登录注册。（搜索：内品牌）
      if (!item.activitySignupInfoVO) {
        const status = await businessUserSignup(item.id)
        if (!status) {
          return
        }
      }
      const infoStatus = await getActivityAndUserInfo(item.id)
      if (!infoStatus) {
        return
      }
      this.$jumpTo({
        name: 'activity-admin-index',
        params: {
          id: item.id
        }
      })
    },
    verifyGroupAccount() {
      // 进入活动专区时需要为主动营销的培训老师切换集团账号，因为商场账号有许多不方便。
      return new Promise((resolve) => {
        const groupAccount = this.accountList.find((x) => x.orgId === '1')
        if (
          !['S003116', 'S013412', 'S010430', 'S004468', 'S000044'].includes(this.userInfo?.orgNo) &&
          this.userInfo?.orgId !== '1' &&
          groupAccount
        ) {
          Confirm({
            content: '当前手机号存在集团用户，已为您自动切换为集团用户账号。',
            confirmText: '确认切换',
            cancelText: '取消',
            showCancel: env.nodeEnvType !== 'PRO' || env.envVersion !== 'release',
            confirm: async () => {
              const isSuccess = await this.switchGroupAccount(groupAccount.id)
              resolve({ status: isSuccess })
            },
            cancel() {
              resolve({ status: true })
            }
          })
        } else {
          resolve({ status: true })
        }
      })
    },
    // 切换集团账号
    async switchGroupAccount(id) {
      const { status, message } = await this.$http('common/switchPosition', { id }, { loading: '正在切换账号...' })
      if (!status) {
        this.$Toast(message)
      } else {
        await this.userInfoInit({ isLogin: false, isReload: false })
        this.$Toast('账号切换成功')
      }
      return status
    },
    async pageInit() {
      this.pageLoaded = true
      await this.getTopTabs()
      this.initChargingMask()
      if (!this.topTabsList.length) {
        return
      }
      const { status } = await this.verifyGroupAccount()
      if (!status) {
        this.$back()
      }
      this.params.ucUserId = this.userInfo?.id
      this.params.mobile = this.userInfo?.mobile
      this.params.orgId = this.userInfo?.orgId
      this.getOrgAccountRoleType()
      this.getUserInfo()
    },
    async onGotoOperateTips() {
      await this.getMcsDetail()
      if (this.mcsList && this.mcsList.length === 1) {
        this.$jumpTo({
          name: 'scene-operation-guidance',
          params: { articleId: this.mcsList[0].id, title: this.mcsList[0].title }
        })
      } else {
        this.$jumpTo({ name: 'scene-operation-guidance-List', params: { catalogId: this.catalogId } })
      }
    },
    async getMcsDetail() {
      const catalogId = {
        UAT: '927995448131244034',
        PRO: '927993745936560162'
      }
      this.catalogId = catalogId[env.nodeEnvType]
      const { status, data } = await this.$http('business/selectArticlePage', {
        searchType: 'mtds_superguide',
        catalogId: this.catalogId
      })
      if (!status) {
        return
      }
      this.mcsList = data.records
    },
    async getTopTabs() {
      const totalTabsList = [
        {
          name: '优惠宝',
          code: 'promotion'
        },
        {
          name: '活动政策',
          code: 'policy'
        }
      ]
      const loadingList = []
      totalTabsList.forEach((item) => {
        loadingList.push(this.getPagePermission(item.code))
      })
      const permission = await Promise.all(loadingList)
      this.topTabsList = totalTabsList.filter((item, index) => permission[index])
    },
    changeTopTabs(item) {
      this.topChecked = item.index
      this.dataList = []
      this.total = 0
      if (this.curTopTabsType === 'promotion') {
        this.getPageList()
      } else {
        this.getPolicyList()
      }
    },
    // 获取活动政策数据
    async getPolicyList(pageNo = 1) {
      const catalogId = {
        UAT: '1043873341931167744',
        PRO: '1045793458680651795'
      }
      this.policyParams.catalogId = catalogId[env.nodeEnvType]
      this.loading = 'loading'
      this.policyParams.pageNo = pageNo
      const { status, data, message } = await this.$http('business/selectArticlePage', this.policyParams)
      if (!status) {
        this.loading = 'error'
        return this.$Toast(message)
      }
      this.dataList = data.records
      this.total = data.total
      this.loading = 'success'
    },
    toPolicyDetail(item) {
      if (item.templateCode === 'cms_oppein_information') {
        this.$jumpTo({
          name: 'group-info-detail',
          params: { id: item.id }
        })
      } else {
        this.$jumpTo({ name: 'mcs-detail', params: { articleId: item.id } })
      }
    },
    // 初始化滚动组件高度
    initChargingMask(retryTimes = 0) {
      //想要获取高度的元素名（class/id）
      const titleH = uni.createSelectorQuery().in(this).select('#page-tab')
      if (!titleH) {
        // 如没有找到元素，0.2秒后重试，最多重试3次
        if (retryTimes >= 3) {
          return
        }
        setTimeout(() => {
          this.initChargingMask(retryTimes + 1)
        }, 200)
        return
      }
      titleH
        .boundingClientRect((data) => {
          console.log('titleH', data)
          this.chargingMaskTop = data?.bottom || 0
          // this.scrollListHeight = this.systemInfo.windowHeight - top - this.bottom - this.headerHeight + 'px'
          //计算高度：元素高度=窗口高度-元素距离顶部的距离（data.top）
        })
        .exec()
    }
  },
  async onLoad(query) {
    this.isLogined && !this.pageLoaded && this.pageInit()
    this.query = query
    this.moreChoices = 'going'
    this.currentTab = query?.activityKey || 'onlineActivity'
    console.log('query', query)
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    // await this.getPermission()
    // this.getCmsInfoPage()
    // this.$refs[this.currentTab].initPage(query)
    if (query.isCreateActivity) {
      this.$nextTick(function () {
        this.addActivity()
      })
    }
    uni.$on('activityListTab', (type) => {
      this.showTemplateList = false
      this.current = this.tabsList.findIndex((item) => item.value === type)
      this.getPageList(1)
    })
  },
  onUnload() {
    uni.$off('activityListTab')
  }
}
</script>
<style lang="scss" scoped>
.top-tabs {
  padding-bottom: 10rpx;
  background: #fff;
}
.activity_item {
  padding-bottom: 10rpx;
  border-radius: 16rpx;
  &-name {
    font-size: 32rpx;
    font-weight: bold;
  }
  &-button {
    margin-right: 16rpx;
    margin-bottom: 10rpx;
    font-size: 24rpx;
    display: inline-block;
    padding: 15rpx 30rpx;
    border-radius: 30rpx;
    color: #f58e18;
    background-color: #f1f3f5;
    text-align: center;
    width: 96rpx;
  }
  &-image {
    position: relative;
    font-size: 0;
    &-type {
      position: absolute;
      z-index: 99;
      top: 0;
      left: 0;
      font-size: 22rpx;
      color: #ffffff;
      width: 104rpx;
      height: 30rpx;
      line-height: 30rpx;
      text-align: center;
      background: linear-gradient(131deg, #ffe7c7 0%, #c7862f 100%);
      border-radius: 8rpx 0rpx 8rpx 0rpx;
    }
  }
}
.employee_platform {
  color: #f58e18;
  font-size: 32rpx;
}
.copy_button {
  display: inline-block;
  border-radius: 5rpx;
  padding: 0 5rpx;
  color: #fd6106;
  border: 1px solid #fd6106;
}
.create_button {
  position: fixed;
  width: 100%;
  z-index: 99;
  bottom: 0;
  &-icon {
    width: 670rpx;
    font-size: 36rpx;
    background-color: #f58e18;
    border-radius: 60rpx;
    margin: 20rpx auto;
  }
}

.templateListTitle {
  font-size: 36rpx;
  color: #333333;
  text-align: center;
  font-weight: bold;
  padding-top: 36rpx;
  padding-bottom: 22rpx;
  margin: 0 36rpx 24rpx 36rpx;
  border-bottom: 1px solid #f3f3f3;
}
.template-tab {
  padding-bottom: 30rpx;
  &-name {
    padding: 0 36rpx;
    font-size: 32rpx;
    font-weight: bold;
    color: #333333;
  }
}
.template-list {
  height: 65vh;
  overflow-y: scroll;
  background: #f2f3f5;
}
.playWay-button {
  display: inline-block;
  width: 120rpx;
  height: 50rpx;
  line-height: 50rpx;
  text-align: center;
  border-radius: 30rpx;
  color: #ffffff;
  background-color: #ffbe92;
  &-active {
    background-color: #f19048;
  }
}
.temp-item {
  &-name {
    padding-left: 12rpx;
    border-left: 6rpx solid #f58e18;
    font-size: 30rpx;
    font-weight: bold;
    color: #333333;
  }
  &-list {
    border-radius: 16rpx;
    &-name {
      display: flex;
      font-weight: bold;
      justify-content: space-between;
      align-items: center;
      font-size: 32rpx;
    }
    &-number {
      font-size: 24rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }
    &-downloadText {
      font-size: 24rpx;
      text-decoration: underline;
      margin-right: 16rpx;
    }
  }
}

.search-bar {
  display: flex;
  align-items: center;

  .search {
    flex: 1;
  }

  .operate-tips-btn {
    flex-shrink: 0;
    width: 178rpx;
    line-height: 68rpx;
    margin-right: 24rpx;
    border-radius: 33rpx;
    background: #f58e18;
    font-size: 28rpx;
    color: #fff;
    text-align: center;
  }
}
.policy-item {
  margin-bottom: 24rpx;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  &-info {
    padding: 24rpx 20rpx;
  }
  &-title {
    padding-bottom: 12rpx;
    font-weight: 400;
    font-size: 30rpx;
    color: #333333;
  }
  &-sub-title {
    font-size: 28rpx;
    color: #666;
  }
}
</style>
