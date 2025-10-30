<template>
  <view class="calling-card__company">
    <view v-if="companyInfo">
      <!-- <view class="op-flex-x-center">
        <u-image width="100%" mode="widthFix" :lazyLoad="false" :src="companyLogo"></u-image>
        <sl-image height="300rpx" :lazyLoad="false" :src="companyLogo"></sl-image>
      </view> -->
      <view class="company-info">
        <view class="company-group">
          <view class="title">公司名称</view>
          <u-line color="#EAEAEA" />
          <view class="value">{{ companyInfo.companySimpleName || '-' }}</view>
        </view>
        <view class="company-group">
          <view class="title">公司简介</view>
          <u-line color="#EAEAEA" />
          <view class="value">{{ companyInfo.companyExplain || '-' }}</view>
        </view>
        <view class="company-group">
          <view class="title">公司信息</view>
          <u-line color="#EAEAEA" />
          <view class="value">{{ companyInfo.companyInformation || '-' }}</view>
        </view>
        <view class="company-group">
          <view class="title">经营范围</view>
          <u-line color="#EAEAEA" />
          <view class="value">{{ companyInfo.companyManageRange || '-' }}</view>
        </view>
        <view class="company-tips">注：如需修改，请联系商场Admin在MTDS系统进行修改。</view>
      </view>
    </view>
    <view v-else>暂无公司信息</view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { DEFAULT_HEAD } from '@/utils/_var'
import env from '@/utils/env'

export default {
  components: {},
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      ossUrl: env.ossUrl,
      companyInfo: null
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    companyLogo() {
      let companyLogo = this.defaultQrcode
      if (this.companyInfo?.companyLogo) {
        companyLogo = `${env.ossUrl}/${this.companyInfo.companyLogo}`
      }
      return companyLogo
    }
  },
  methods: {
    // 获取名片信息
    async getMarketCompanyInformation() {
      const { status, data, message } = await this.$http(
        'common/getMarketCompanyInformation',
        { orgId: this.userInfo.orgId },
        {
          loading: '获取公司信息...'
        }
      )
      if (!status) {
        uni.showToast({ title: message || '名片信获取失败', icon: 'none' })
        return
      }
      this.companyInfo = data
    }
  },
  async onLoad() {
    this.getMarketCompanyInformation()
  }
}
</script>
<style>
page {
  background: #fff;
}
</style>
<style lang="scss" scoped>
.calling-card__company {
  padding: 24rpx;
  .company-group {
    margin-bottom: 30rpx;
    .title {
      font-size: 32rpx;
      font-weight: 500;
      color: #111;
      padding: 12rpx 0;
    }
    .value {
      font-size: 24rpx;
      font-weight: 400;
      color: #666;
      padding: 12rpx 0;
    }
  }
  .company-tips {
    font-size: 24rpx;
    font-weight: 400;
    color: #111;
  }
}
</style>
