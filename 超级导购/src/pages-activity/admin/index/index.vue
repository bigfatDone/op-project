<template>
  <div class="main">
    <div
      class="page-top"
      :style="{
        backgroundImage: `url(${imgList[0]})`,
        backgroundSize: '100% 100%'
      }"
    >
      <sl-navbar :showSearchBtn="false" type="dark" :transparentBg="true" :fixed="false"></sl-navbar>
    </div>
    <div class="page-content" v-if="activityUser && activityInfo">
      <UserInfo></UserInfo>
      <ActivityInfo ref="activityInfo"></ActivityInfo>
      <TaskInfo ref="taskInfo"></TaskInfo>
      <CustomerData ref="CustomerData"></CustomerData>
      <Tools title="推广工具" :menu-list="pushMenuList"></Tools>
      <Tools title="管理工具" :menu-list="manageMenuList"></Tools>
      <div class="activity-list-banner" @click="toActivityList">
        <img :src="imgList[1]" mode="widthFix" />
      </div>
    </div>
    <div v-else class="page-loading">正在加载...</div>
    <TipsDialog v-if="query && query.activityId" :activityId="query.activityId"></TipsDialog>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import UserInfo from './components/UserInfo.vue'
import ActivityInfo from './components/ActivityInfo.vue'
import TaskInfo from './components/TaskInfo.vue'
import CustomerData from './components/CustomerData.vue'
import Tools from './components/Tools.vue'
import TipsDialog from './components/TipsDialog.vue'

import { handlePath, getQrCodeContent, isObject } from '@/utils/tools'
import { Alert } from '@/utils/dialog'
import { getToolPermission } from '@/pages-activity/static/index'
import { getUserInfo, businessUserSignup, getActivityAndUserInfo, getUserByUid } from '@/pages-activity/static/index'

export default {
  components: {
    UserInfo,
    ActivityInfo,
    TaskInfo,
    CustomerData,
    Tools,
    TipsDialog
  },
  // mixins: [EntryMixin],
  data() {
    return {
      query: null,
      imgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/mine-bg.png', 750, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/activity-list-banner.png', 750, true)
      ],
      customerStatistic: null,
      pushMenuList: [
        {
          name: '推广海报',
          type: 'spreadPoster',
          icon: 'push-poster.png',
          path: 'activity-admin-QrcodeSpreadPosterList',
          background: '#FEFAF2'
        },
        {
          name: '直播海报',
          type: 'livePoster',
          icon: 'live-poster.png',
          path: 'activity-admin-QrcodeSpreadPosterList',
          params: {
            isLive: 'true'
          },
          background: '#EFF9F8'
        },
        {
          name: '邀请员工',
          type: 'loginPoster',
          icon: 'login-poster.png',
          path: 'staff-poster',
          background: '#F2F6FE'
        },
        {
          name: '扫码核销',
          type: 'scanCheck',
          icon: 'scan-check.png',
          background: '#FDF4F5'
        }
      ],
      manageMenuList: [
        {
          name: 'KPI',
          type: 'kpi',
          icon: 'kpi.png',
          path: 'activity-kpi-index',
          background: '#FDF4F5'
        },
        {
          name: '数据导出',
          type: 'exportData',
          icon: 'export-data.png',
          path: 'activity-admin-dataExport',
          background: '#FEFAF2'
        },
        {
          name: '虚拟数据',
          type: 'fakeData',
          icon: 'fake-data.png',
          path: 'activity-admin-fakeData',
          background: '#F4FBFD'
        },
        {
          name: '商品管理',
          type: 'goodsManage',
          icon: 'live-goods.png',
          path: 'activity-product-productSetting',
          background: '#F5F3FF'
        },
        {
          name: '直播红包',
          type: 'liveRedPacket',
          icon: 'live-red.png',
          path: 'activity-admin-RedPacket',
          background: '#FDF4F5'
        }
      ],
      isFromLogin: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo'])
  },
  // 下拉刷新
  async onPullDownRefresh() {
    this.initStart()
    uni.stopPullDownRefresh()
  },
  methods: {
    async initStart(query) {
      const checkRoleRes = await this.checkRole()
      if (!checkRoleRes) {
        return
      }
      if (query.toPoster) {
        this.$jumpTo({ name: 'activity-admin-QrcodeSpreadPosterList' })
      }

      this.getTools()
      this.$nextTick(() => {
        this.$refs.activityInfo && this.$refs.activityInfo.initData()
        this.$refs.CustomerData && this.$refs.CustomerData.initData()
        this.$refs.taskInfo && this.$refs.taskInfo.initData()
      })
    },
    toActivityList() {
      this.$jumpTo({
        name: 'activity-list',
        params: {
          title: '优惠宝',
          isCreateActivity: true
        }
      })
    },
    async checkRole() {
      if (this.activityUser?.businessOrgId === 1 && !this.activityUser?.dataAuthorityRole.includes('MANAGER')) {
        const { status, data } = await this.$http('user/selectAccountById', {
          accountId: this.activityInfo.creatorId
        })
        if (status) {
          const message = `你的管理员身份已发生变更，请联系活动创建人[${data?.orgNo}-${this.activityInfo.creator}]重新赋予管理员权限后进入`
          this.$store.commit('setActivityErrorDialogMessage', message)
        }
        return false
      }
      return true
    },
    getTools() {
      const activityType = this.activityInfo.type
      this.pushMenuList.forEach((item) => {
        this.$set(item, 'show', true)
        if (item.type === 'scanCheck') {
          // 全国活动、区域活动
          if ([0, 2].includes(activityType)) {
            if (!['ORG_MANAGER', 'DIANZHANG', 'DAOGOU'].includes(this.activityUser?.dataAuthorityRole)) {
              item.show = false
            }
            if (['ORG_MANAGER'].includes(this.activityUser?.dataAuthorityRole) && this.activityUser?.externalBusinessUser) {
              item.show = false
            }
          }
          // 直播小助理，有权限
          if (this.activityUser?.otherAuthorityRole === 'LIVE_MANAGER') {
            item.show = true
          }
        }
        if (item.type === 'livePoster') {
          item.show = this.activityUser?.activityPlayWays && this.activityUser?.activityPlayWays.includes('LIVE')
        }
        if (item.type === 'loginPoster' && ['DIANZHANG', 'DAOGOU'].includes(this.activityUser?.dataAuthorityRole)) {
          item.show = false
        }
      })

      this.manageMenuList.forEach((item) => {
        this.$set(item, 'show', getToolPermission(this.activityInfo, this.activityUser, item.type))
      })
    }
  },
  async onLoad(query) {
    this.$store.commit('setActivityErrorDialogMessage', null) // 清除错误
    if (!this.userInfo) {
      return
    }
    let options = this.$deepClone(query)
    if (options?.scene) {
      const sceneData = await getQrCodeContent(query.scene)
      if (isObject(sceneData)) {
        options = { ...options, ...sceneData }
      }
    }
    const activityId = options.aid || options.activityId || options.id
    this.query = { ...options, activityId }
    if (!this.activityUser || !this.activityInfo || activityId !== this.activityInfo.id) {
      if (!activityId) {
        return Alert('参数活动id缺失', this.$back())
      }
      if (options.uid) {
        await getUserByUid(options.uid)
      } else {
        await getUserInfo()
        const status = await businessUserSignup(activityId)
        if (!status) {
          return
        }
      }
      await getActivityAndUserInfo(activityId)
      console.log('activityInfo', this.activityInfo)
    }
    await this.initStart(options)
  }
}
</script>

<style lang="scss" scoped>
.main {
  position: relative;
  padding-top: 200rpx;
  min-height: 100vh;
  overflow: hidden;
  background: #f2f3f5;
  &.notice-mask {
    height: 100vh;
  }
  .page-top {
    position: absolute;
    top: 0;
    width: 100%;
    height: 530rpx;
    .navbar-box {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
    }
  }
  .page-content {
    position: relative;
    padding: 0 30rpx;
  }
  .page-loading {
    padding-top: 30vh;
    text-align: center;
    font-size: 28rpx;
  }
}
.main-embedded {
  padding-top: 100rpx;
  .page-top {
    height: 430rpx;
  }
}
.activity-list-banner {
  width: 100%;
  > img {
    width: 100%;
  }
}
</style>
