<template>
  <view class="pages-home__version-popup">
    <!-- 版本提示 -->
    <u-popup
      :show="showVersionTip"
      mode="center"
      :safe-area-inset-bottom="false"
      :closeOnClickOverlay="false"
      @close="close"
      :customStyle="{ borderRadius: '20rpx', overflow: 'hidden' }"
    >
      <view class="head-container">
        <view class="head-bg">
          <view class="head-bg-left">
            <u-image width="150rpx" height="150rpx" mode="heightFix" :lazyLoad="false" :src="infoBg1"></u-image>
          </view>
          <view class="head-bg-right">
            <u-image width="150rpx" height="150rpx" mode="heightFix" :lazyLoad="false" :src="infoBg2"></u-image>
          </view>
        </view>
        <view class="head-title op-nowrap">{{ versionContent.title }}</view>
      </view>
      <view class="content-container">
        <view class="content" v-html="versionContent.content"></view>
        <view class="comfirm" @click="close()">开始体验</view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/my`
const t = new Date().getTime()
export default {
  data() {
    return {
      infoBg1: `${imageOssPath}/info-bg1.png?t=${t}`,
      infoBg2: `${imageOssPath}/info-bg2.png?t=${t}`,
      // 维护在CMS的素材ID
      versionWebsiteIds: {
        SIT: '1583013981710458882',
        UAT: '1583013981710458882',
        VER: '1583013981710458882',
        PRO: '1583416125101580289'
      },
      // 是否展示版本信息弹窗
      showVersionTip: false,
      // 版本信息内容
      versionContent: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    // 初始化弹窗逻辑
    init() {
      // this.getCmsQueryCommonInfoById()
      if (this.userInfo && this.userInfo.id) {
        const checkShowTipTime = uni.getStorageSync('checkShowTipTime') || null
        const nowTime = new Date().getTime()
        if (!checkShowTipTime || nowTime - checkShowTipTime > 600000) {
          this.getCmsIsLookPermForInfo()
          uni.setStorageSync('checkShowTipTime', nowTime)
        }
      }
    },

    // 展示弹窗
    show() {
      this.showVersionTip = true
      this.$emit('change', this.showVersionTip)
    },

    // 关闭弹窗
    close() {
      this.showVersionTip = false
      this.$emit('change', this.showVersionTip)
      this.$emit('close')
    },

    // 检测用户是否有权限查看版本提示
    async getCmsIsLookPermForInfo() {
      try {
        const params = {
          infoId: this.versionWebsiteIds[env.nodeEnvType]
        }
        const { status, data } = await this.$http('home/cmsIsLookPermForInfo', params, { hasToast: false })
        if (!status) {
          return
        }
        if (data && +data.authorityFlag === 1) {
          this.getBehaviorExist()
        }
      } catch (error) {
        console.error('getCmsIsLookPermForInfo error', error)
      }
    },
    // 检测用户是否有浏览过版本提示
    async getBehaviorExist() {
      try {
        const params = {
          actionType: 'VIEW',
          creatorId: this.userInfo.id,
          businessType: 'SUPER_GUIDE_UPGRADE',
          businessId: this.versionWebsiteIds[env.nodeEnvType]
        }
        const { status, data } = await this.$http('home/getBehaviorExist', params, { hasToast: false })
        if (!status) {
          return
        }
        // 未浏览过则弹出
        if (!data) {
          this.getCmsQueryCommonInfoById()
        }
      } catch (error) {
        console.error('getBehaviorExist error', error)
      }
    },
    // 获取版本信息
    async getCmsQueryCommonInfoById() {
      try {
        const params = {
          id: this.versionWebsiteIds[env.nodeEnvType]
        }
        const { status, data } = await this.$http('home/cmsQueryCommonInfoById', params, { hasToast: false })
        if (!status) {
          return
        }
        data.content = data.content.replace(
          /\<img/gi,
          '<img style="max-width:100%;height:auto;display:block;margin-top:0;margin-bottom:0;"'
        )
        this.versionContent = data
        uni.hideTabBar({ animation: false })
        this.$emit('show')
        this.behaviorCreate()
      } catch (error) {
        console.error('getCmsQueryCommonInfoById error', error)
      }
    },

    // 创建查看记录
    async behaviorCreate() {
      const params = {
        businessId: this.versionWebsiteIds[env.nodeEnvType],
        businessName: '超级导购工具升级',
        businessType: 'SUPER_GUIDE_UPGRADE',
        actionType: 'VIEW'
      }
      try {
        this.$http('case/behaviorCreate', params)
      } catch (error) {
        console.error('behaviorCreate', error)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.pages-home__version-popup {
  .head {
    &-container {
      position: relative;
    }
    &-bg {
      height: 150rpx;
      background: linear-gradient(315deg, #5887ff 0%, #275de9 100%);
      position: relative;
      &-left {
        position: absolute;
        left: 0;
        top: 30rpx;
      }
      &-right {
        position: absolute;
        right: 154rpx;
        top: 0;
      }
    }
    &-title {
      text-align: center;
      font-size: 32rpx;
      font-weight: 500;
      color: #fff;
      padding-top: 20rpx;
      position: absolute;
      left: 24rpx;
      right: 24rpx;
      top: 45rpx;
      text-align: center;
    }
  }
  .content {
    &-container {
      width: 660rpx;
      .title {
        text-align: center;
        font-size: 32rpx;
        font-weight: 500;
        color: #000;
        padding-top: 20rpx;
      }
      .content {
        padding: 24rpx;
        max-height: 800rpx;
        overflow-y: scroll;
        font-size: 28rpx;
        color: #333;
        line-height: 48rpx;
        img {
          width: 100%;
        }
      }
      .comfirm {
        border-top: 1rpx solid #ececec;
        font-size: 32rpx;
        font-weight: 600;
        color: #4367ff;
        height: 100rpx;
        line-height: 100rpx;
        text-align: center;
      }
    }
  }
}
</style>
