<template>
  <view class="pages-home__version-popup">
    <!-- 版本提示 -->
    <u-popup
      :show="showPopup"
      mode="center"
      :safe-area-inset-bottom="false"
      @close="close"
      :customStyle="{ borderRadius: '20rpx', overflow: 'hidden' }"
    >
      <view class="op-flex-y-center op-flex-column">
        <view class="head-container">
          <view class="head-title op-nowrap">超级导购月报</view>
        </view>
        <view class="content-container">
          <view class="content-bg">
            <sl-image-custom width="670rpx" height="342rpx" mode="heightFix" :lazyLoad="false" :src="infoBg"></sl-image-custom>
          </view>
          <view class="content-text op-flex-xy-center">
            <view>
              <view class="line-top"></view>
              <view v-if="monthReportData">
                <text class="count">{{ monthReportData.month }}</text>
                <text class="unit">月</text>
              </view>
              <view class="line-bottom"></view>
            </view>
          </view>
        </view>
        <view class="foot-container">
          <view class="comfirm" @click="toDetail()">立即查看</view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/month-report`
export default {
  data() {
    return {
      infoBg: `${imageOssPath}/popup-bg.png`,
      // 是否展示版本信息弹窗
      showPopup: false,
      // 版本信息内容
      versionContent: '',
      // 月度信息
      monthReportData: null
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    isGroup() {
      return this.userInfo?.orgId === '1'
    }
  },
  methods: {
    // 初始化弹窗逻辑
    async init() {
      if (this.userInfo && this.userInfo.id) {
        this.getCurMonthReport()
      }
    },

    // 展示弹窗
    show() {
      this.showPopup = true
      this.$emit('change', this.showPopup)
    },

    // 关闭弹窗
    close() {
      this.showPopup = false
      this.$emit('change', this.showPopup)
      this.$emit('close')
    },

    toDetail() {
      const { year, month } = this.monthReportData
      if (this.isGroup) {
        this.$jumpTo({ name: 'month-report-detail-group', params: { year, month } })
      } else {
        this.$jumpTo({ name: 'month-report-detail', params: { year, month, orgNo: this?.userInfo?.orgNo } })
      }
    },

    // 检测用户是否有浏览过版本提示
    async getBehaviorExist(businessId) {
      try {
        const params = {
          actionType: 'VIEW',
          creatorId: this.userInfo.id,
          businessType: this.isGroup ? 'GROUP_MONTH_REPORT_SPTL' : 'MARKET_MONTH_REPORT_SPTL',
          businessId: businessId
        }
        const { status, data } = await this.$http('home/getBehaviorExist', params, { hasToast: false })
        if (!status) {
          return
        }
        // 未浏览过则弹出
        if (!data) {
          await this.behaviorCreate(businessId)
          this.$emit('show')
        }
      } catch (error) {
        console.error('getBehaviorExist error', error)
      }
    },

    // 创建查看记录
    async behaviorCreate(businessId) {
      const params = {
        businessId: businessId,
        businessName: '超级导购月报',
        businessType: this.isGroup ? 'GROUP_MONTH_REPORT_SPTL' : 'MARKET_MONTH_REPORT_SPTL',
        actionType: 'VIEW'
      }
      try {
        this.$http('case/behaviorCreate', params)
      } catch (error) {
        console.error('behaviorCreate', error)
      }
    },

    // 获取月报
    async getCurMonthReport() {
      try {
        const api = this.isGroup ? 'business/getGroupCurrentMonthReport' : 'business/getCurMonthReport'
        const { status, data } = await this.$http(api, {}, { hasToast: false })
        if (!status || !data) {
          return
        }
        this.monthReportData = data
        if (data) {
          this.getBehaviorExist(this.isGroup ? `${this.monthReportData.year}-${this.monthReportData.month}` : `${data.id}`)
        }
      } catch (error) {
        console.error('getCmsQueryCommonInfoById error', error)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.pages-home__version-popup {
  .head-container {
    .head-title {
      text-align: center;
      font-size: 40rpx;
      font-weight: 600;
      color: #333;
      padding-top: 35rpx;
      padding-bottom: 40rpx;
    }
  }
  .content-container {
    position: relative;
    .line-top {
      position: relative;
      width: 158rpx;
      height: 4rpx;
      background: #ffffff;
      &::after {
        content: '';
        width: 36rpx;
        height: 4rpx;
        position: absolute;
        top: 0;
        left: 0;
        background: #63ffc8;
      }
    }
    .line-bottom {
      width: 158rpx;
      height: 1rpx;
      background: #ffffff;
    }
    .content-text {
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      bottom: 0;
      margin: auto;
      text-align: center;
      .count {
        font-weight: 600;
        font-size: 100rpx;
        color: #ffffff;
      }
      .unit {
        font-weight: 600;
        font-size: 36rpx;
        color: #ffffff;
      }
    }
  }
  .foot-container {
    padding-top: 35rpx;
    padding-bottom: 54rpx;
    .comfirm {
      width: 614rpx;
      height: 88rpx;
      font-size: 32rpx;
      font-weight: 600;
      line-height: 88rpx;
      color: #fff;
      background: #4367ff;
      text-align: center;
      border-radius: 88rpx;
    }
  }
}
</style>
