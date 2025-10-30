<template>
  <view class="pages-bussiness__live-training-index">
    <view class="content">
      <view class="content-head">
        <view class="content-head-image" v-if="liveData.picture">
          <sl-image-custom :isPreview="true" :src="liveData.picture" width="100vw" height="100vw"></sl-image-custom>
        </view>
      </view>
      <view class="content-bg-image">
        <view>
          <sl-image-custom
            :isPreview="false"
            :src="handlePath(imageConfig.liveTrainingBg)"
            width="100vw"
            mode="widthFix"
            :setBgColor="false"
          ></sl-image-custom>
        </view>
        <view class="content-history-live">
          <view class="op-flex-xy-center">
            <view class="btn-group appointment reserved op-flex-xy-center" v-if="appointmentStatus">
              <sl-icon name="yuyuezhibo" color="#fff" size="32rpx"></sl-icon>
              <span class="op-m-l-10">已预约</span>
            </view>
            <view
              class="btn-group appointment op-flex-xy-center"
              @click="handleAppointment"
              v-else-if="!liveStatus || liveStatus === 'notStart'"
            >
              <sl-icon name="yuyuezhibo" color="#fff" size="32rpx"></sl-icon>
              <span class="op-m-l-10">预约直播</span>
            </view>
          </view>
          <div class="op-flex-xy-center">
            <view class="btn-group history op-flex-xy-center" @click="handleHistory">
              <sl-icon name="huigulishi" color="#999" size="32rpx"></sl-icon>
              <span class="op-m-l-10">回顾历史直播</span>
            </view>
          </div>
        </view>
      </view>
      <view class="content-publicity op-flex-xy-center">
        <video
          class="content-publicity-video"
          object-fit="contain"
          autoplay
          loop
          show-mute-btn
          :muted="muted"
          :src="imageConfig.publicityMp4"
          @fullscreenchange="fullscreenchange"
        ></video>
      </view>
      <view class="content-foot">
        <view class="content-foot-image">
          <sl-image-custom
            :isPreview="true"
            :src="handlePath(imageConfig.liveTrainingPublicityJpg)"
            width="100%"
            mode="widthFix"
            radius="24rpx"
          ></sl-image-custom>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools'
import { ACCESS_TOKEN } from '@/utils/_var.js'
import { toLoginPage } from '@/utils/uniapi.js'

import env from '@/utils/env'
import weixin from '@/libs/weixin.js'
const tmplIds = [weixin.wxTmplIds.liveTraining, weixin.wxTmplIds.serviceNo, weixin.wxTmplIds.case]
const imageOssPath = `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/pages-business/live-training`
const imageConfig = {
  publicityMp4: `${imageOssPath}/publicity1.mp4`,
  liveTrainingPublicityPng: `${imageOssPath}/live-training-publicity.png`,
  liveTrainingPublicityJpg: `${imageOssPath}/live-training-publicity.jpg`,
  liveTrainingBg: `${imageOssPath}/live-training-bg.png`
}
export default {
  data() {
    return {
      imageConfig,
      // 当前直播数据 已结束、未开始最近的一条
      liveData: {},
      // 预约状态
      appointmentStatus: false,
      // 是否静音播放
      muted: true
    }
  },
  computed: {
    liveStatus() {
      // 直播状态，notStart:未开始，living:直播中，finished:已结束
      return this.liveData?.liveStatus
    }
  },
  methods: {
    handlePath,
    async getLiveData() {
      const cmsConfig = {
        websiteIds: {
          SIT: '6cc1c5ffa2eb4f248db2609ca4792d93',
          UAT: '6cc1c5ffa2eb4f248db2609ca4792d93',
          VER: '6cc1c5ffa2eb4f248db2609ca4792d93',
          PRO: '4767a6709dbc4fe9aeb5906e037e5e33'
        },
        categoryIds: {
          SIT: '1646430751120687105',
          UAT: '1646430751120687105',
          VER: '1646430751120687105',
          PRO: '1645232704818339841'
        }
      }
      const { status, data } = await this.$http('business/findRecentlyLiveByCategoryId', {
        categoryId: cmsConfig.categoryIds[env.nodeEnvType],
        getSubCategory: false
      })
      if (!status) {
        return
      }
      this.liveData = data
      if (data?.liveStatus === 'notStart') {
        this.checkAppointment()
      }
    },
    // 查询是否预约
    async checkAppointment() {
      const accessToken = this.$storage.getItem(ACCESS_TOKEN)
      if (!accessToken) {
        return
      }
      const { status, data } = await this.$http('business/liveExistByInfoId', {
        infoId: this.liveData.id
      })
      if (!status) {
        return
      }
      this.appointmentStatus = data
    },
    // 预约直播
    async handleAppointment() {
      const accessToken = this.$storage.getItem(ACCESS_TOKEN)
      if (!accessToken) {
        this.$storage.setItem('LIVE_NOTIFY', 'notStart')
        toLoginPage(true, { isToFormUrl: false })
        return
      }
      if (this.appointmentStatus) {
        return
      }
      const { status, data, message } = await this.$http('business/liveAppointment', {
        cmsInfoId: this.liveData.id,
        // appointment:预约cancelAppointment:取消预约
        liveAppointmentType: 'appointment'
      })
      if (!status || !data) {
        this.$Toast(message || '预约失败, 请稍候重试')
        return
      }
      uni.requestSubscribeMessage({ tmplIds })
      this.$Toast('预约成功')
      this.getLiveData()
    },
    // 查看直播历史记录
    handleHistory() {
      const accessToken = this.$storage.getItem(ACCESS_TOKEN)
      if (!accessToken) {
        this.$storage.setItem('LIVE_NOTIFY', 'liveNotifyHistory')
        toLoginPage(true, { isToFormUrl: false })
      } else {
        this.$jumpTo({ name: 'live-training-history' })
      }
    },
    // 全屏事件监听
    fullscreenchange(event) {
      this.muted = !event?.detail?.fullScreen
    },
    // 下拉刷新触发对应组件的刷新事件
    async pullDownRefresh() {
      await this.getLiveData()
      uni.stopPullDownRefresh()
    }
  },
  onLoad() {
    this.$storage.removeItem('LIVE_NOTIFY')
    this.getLiveData()
  },
  // 下拉刷新
  onPullDownRefresh() {
    this.pullDownRefresh()
  }
}
</script>
<style>
page {
  background-color: #0b1840;
}
</style>
<style lang="scss" scoped>
.pages-bussiness__live-training-index {
  padding-bottom: 60rpx;
  .content {
    color: #333;
  }
  .content-bg-image {
    width: 100%;
    margin-top: -65rpx;
    position: relative;
  }
  .content-history-live {
    position: absolute;
    width: 100%;
    box-sizing: border-box;
    display: flex;
    flex-flow: column;
    justify-content: center;
    padding: 0 48rpx;
    height: 180rpx;
    top: 90rpx;
    .btn-group {
      flex: 1;
      height: 90rpx;
      line-height: 1;
      border-radius: 90rpx;
      font-size: 32rpx;
      font-weight: 400;
      text-align: center;
      color: #fff;
    }
    .history {
      // border: 1px solid #ffffff;
      background-color: transparent;
      color: #999;
    }
    .appointment {
      background: linear-gradient(114deg, #4378ff 0%, #6b43ff 100%);
      &.reserved {
        background: linear-gradient(114deg, #ababaf 0%, #434274 100%);
      }
    }
  }
  .content-publicity {
    box-sizing: border-box;
    padding: 0 24rpx 24rpx;
    border-radius: 24rpx;
    overflow: hidden;
  }
  .content-publicity-video {
    width: 100%;
    border-radius: 24rpx;
    overflow: hidden;
  }
  .content-foot {
    padding: 0 24rpx;
    border-radius: 24rpx;
    overflow: hidden;
    .content-foot-image {
      border-radius: 24rpx;
      overflow: hidden;
    }
  }
}
</style>
