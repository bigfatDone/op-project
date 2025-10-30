<template>
  <view>
    <sl-scroll-page :loading="loading" :list="dataList" :total="total" @reachBottom="reachBottom" customStyle="margin-bottom: 110rpx">
      <view slot="head">
        <sl-image-custom mode="widthFix" width="100%" :src="bannerSrc"></sl-image-custom>
        <sl-search v-model="params.activityName" placeholder="请输入活动名称" @onSearch="handleSearch"></sl-search>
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
      </view>
      <view slot="content" class="page-content">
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
          <view>
            <!-- sourceType=0是电脑端创建的活动不需要编辑按钮 -->
            <view
              class="activity_item-button"
              @click="jumpHandle(item.id, true)"
              v-if="item.sourceType !== 0 && buttonPermission('编辑', item)"
            >
              编辑
            </view>
            <view class="activity_item-button" @click="customerLink(item)">客户链接</view>
            <view class="activity_item-button" v-if="!item.published && buttonPermission('发布', item)" @click="releaseActivity(item)">
              发布
            </view>
            <view class="activity_item-button" v-if="item.moreChoices.length" @click="moreHandleFn(item)">更多</view>
          </view>
        </view>
      </view>
      <view slot="foot" class="op-bg-fff create_button">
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
          <view class="op-m-t-20 op-m-l-20 op-m-r-20 temp-item" v-for="(temp, tempIndex) in templateList" :key="tempIndex">
            <view class="op-p-10 op-m-b-20 temp-item-name">{{ temp.marketName }}</view>
            <view
              class="op-m-b-20 op-m-l-20 op-m-r-20 op-p-20 op-bg-fff temp-item-list"
              v-for="(list, listIndex) in temp.list"
              :key="listIndex"
            >
              <view class="op-flex">
                <view class="op-flex-start">
                  <sl-image-custom
                    width="160rpx"
                    height="160rpx"
                    radius="16rpx"
                    :setBgColor="false"
                    :src="handleTempImgFn(list.activityCarouselPicture)"
                    mode="aspectFill"
                  ></sl-image-custom>
                </view>
                <view class="op-flex-1 op-m-l-20">
                  <view class="op-flex temp-item-list-name">
                    <view class="op-flex-start">{{ list.activityName }}</view>
                    <view class="op-flex-end">
                      <u-button text="创建活动" size="mini" shape="circle" color="#F19048" @click="createActivity(list)"></u-button>
                    </view>
                  </view>
                  <view class="op-flex op-m-t-30">
                    <view class="op-flex-start temp-item-list-number">模版使用次数：{{ list.referenceNumber }}</view>
                    <view
                      v-if="list.activityTemplateMaterial.length"
                      class="op-flex-start op-m-l-10 temp-item-list-downloadText"
                      @click="downLoadTempFiles(list)"
                    >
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
    <u-popup :show="showDownLoad" mode="center" closeable @close="showDownLoad = false">
      <DownLoadTemplateMaterial
        :downLoadInfo="currentDownLoadInfo"
        :imgAddr="imgNoCdn"
        @close="showDownLoad = false"
      ></DownLoadTemplateMaterial>
    </u-popup>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { formatDate, handlePath } from '@/utils/tools'
import { diffTimes } from '../static/tools'
import { getUserInfo, businessUserSignup, getActivityAndUserInfo } from '@/pages-activity/static/index'
import userCenterActivity from '@/pages-activity/static/userCenterActivity'
import DownLoadTemplateMaterial from '../components/DownLoadTemplateMaterial.vue'
export default {
  components: { DownLoadTemplateMaterial },
  mixins: [userCenterActivity],
  data() {
    return {
      loading: 'nomore',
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
      }
    }
  },
  computed: {
    ...mapGetters(['location', 'userInfo', 'activityUser']),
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
    }
  },
  created() {
    uni.$on('activityListTab', (type) => {
      this.showTemplateList = false
      this.current = this.tabsList.findIndex((item) => item.value === type)
      this.getPageList(1)
    })
  },
  methods: {
    formatDate,
    handleImgFn(banner) {
      const url = banner && banner.length ? banner[0].url : ''
      return handlePath(url, null, false)
    },
    handleTempImgFn(imgList) {
      const url = imgList && imgList.length ? imgList[0]?.url : ''
      return url ? this.imgCdn + url : ''
    },
    isShowEdit(status) {
      return true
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
        { name: '整装大家居活动模板', code: 'category_bigfamily' }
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
    async customerLink(item) {
      this.$store.commit('setActivityDetail', item)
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
      this.$jumpTo({ name: 'customer-poster', params: { activityId: item.id } })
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
        this.getPageList(this.params.pageNo + 1)
      }
    },
    async getUserInfo() {
      await getUserInfo()
      this.params.userId = this.activityUser?.user?.id
      this.params.userId && (await this.getPageList(1))
    },
    async getPageList(pageNo = 1) {
      this.loading = 'loading'
      this.params.pageNo = pageNo
      const { status, message, data } = await this.$http('activity/getBusinessUserAvailableActivityList', this.params)
      if (!status) {
        this.loading = 'error'
        return this.$Toast(message)
      }
      this.dataList = data.records.map((x) => ({
        ...x,
        moreChoices: this.moreConfig[this.moreChoices].filter((y) => !y.filter || y.filter(x))
      }))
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
    initPage(query) {
      this.moreChoices = 'going'
      this.params.ucUserId = this.userInfo.id
      this.params.mobile = this.userInfo.mobile
      this.params.orgId = this.userInfo.orgId
      this.getOrgAccountRoleType()
      this.getUserInfo()
    }
  }
}
</script>
<style lang="scss" scoped>
.activity_item {
  border-radius: 16rpx;
  &-name {
    font-size: 32rpx;
    font-weight: bold;
  }
  &-button {
    font-size: 24rpx;
    display: inline-block;
    margin-right: 20rpx;
    padding: 15rpx 30rpx;
    border-radius: 30rpx;
    color: #f58e18;
    background-color: #f1f3f5;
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
    margin: 24rpx;
    padding-left: 12rpx;
    border-left: 6rpx solid #f58e18;
    font-size: 30rpx;
    font-weight: bold;
    color: #333333;
  }
  &-list {
    border-radius: 16rpx;
    &-name {
      margin-left: 30rpx;
      display: flex;
      font-weight: bold;
      justify-content: space-between;
      margin-right: 20rpx;
      flex: 1;
      font-size: 32rpx;
    }
    &-number {
      font-size: 24rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 20rpx 0 0 30rpx;
    }
    &-downloadText {
      font-size: 24rpx;
      text-decoration: underline;
    }
  }
}
</style>
