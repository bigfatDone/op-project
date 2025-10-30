<template>
  <view class="op-my-info-container">
    <view class="head-container">
      <view class="head-back op-flex-y-center">
        <u-navbar :autoBack="true" title="我的资料" titleStyle="color: #fff" bgColor="transparent" leftIconColor="#fff"></u-navbar>
      </view>
      <view class="head-bg">
        <!-- <view class="head-bg-left">
          <u-image width="150rpx" height="150rpx" mode="heightFix" :lazyLoad="false" :src="infoBg1"></u-image>
        </view>
        <view class="head-bg-right">
          <u-image width="150rpx" height="150rpx" mode="heightFix" :lazyLoad="false" :src="infoBg2"></u-image>
        </view> -->
      </view>
      <view class="head-content op-flex">
        <view class="head-content-image">
          <u-image width="150rpx" height="150rpx" mode="heightFix" :lazyLoad="false" :src="defaultHead"></u-image>
        </view>
        <view class="head-content-name op-flex-self-end">
          {{ userInfo.name || '' }}
        </view>
      </view>
    </view>
    <view class="content-container">
      <u-cell-group :border="false">
        <u-cell title="名称" :value="userInfo.name || ''"></u-cell>
        <u-cell title="所属组织">
          <view slot="value">
            {{ userInfo.orgName || '' }}
            <span class="op-font-20" v-if="userInfo.orgNo">({{ userInfo.orgNo || '' }})</span>
          </view>
        </u-cell>
        <u-cell title="手机" :value="userInfo.mobile" style="box-sizing: border-box">
          <view slot="value" class="op-flex">
            <span style="line-height: 24px">{{ userInfo.mobile }}</span>
            <u-button
              type="primary"
              :plain="true"
              size="small"
              customStyle="min-width:45px; height: 23px; margin-left:5px;font-weight:650"
              @click="updateMobile(userInfo.mobile)"
            >
              修改
            </u-button>
          </view>
        </u-cell>
        <!-- 小程序审核原因 暂时屏蔽 -->
        <!-- <u-cell title="QQ" :value="userInfo.qq"></u-cell> -->
        <u-cell title="邮箱" :value="userInfo.email || ''"></u-cell>
        <u-cell title="门店地址" :value="userInfo.address || ''" :border="false"></u-cell>
      </u-cell-group>
    </view>
    <view class="content-container op-m-t-lg">
      <u-cell-group :border="false">
        <u-cell title="账号管理" :isLink="true" @click="$jumpTo('my-info-accountManage')"></u-cell>
        <u-cell title="协议说明" :border="false" :isLink="true" @click="$jumpTo('my-info-agreement')"></u-cell>
      </u-cell-group>
    </view>

    <view class="op-m-t-60 op-p-x-lg">
      <u-button text="帐号切换" shape="circle" color="linear-gradient(to right, #4378FF 0%, #2F80ED 100%)" @tap="switchAccount"></u-button>
    </view>

    <view class="op-m-t-lg op-p-x-lg">
      <u-button text="退出登录" shape="circle" color="linear-gradient(to right, #EB6253 0%, #FC6253 100%)" @tap="logOut"></u-button>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { Confirm } from '@/utils/dialog'
import { DEFAULT_HEAD } from '@/utils/_var'
import { navigateBack } from '@/utils/uniapi'
import env from '@/utils/env'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/my`
const t = new Date().getTime()
export default {
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      isLogoutNow: false,
      infoBg1: `${imageOssPath}/info-bg1.png?t=${t}`,
      infoBg2: `${imageOssPath}/info-bg2.png?t=${t}`
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    ...mapActions(['setUserLogout']),
    backqwe() {
      navigateBack()
    },
    switchAccount() {
      if (this.isLogoutNow) {
        return
      }
      this.$jumpTo('my-account')
    },
    logOut() {
      if (this.isLogoutNow) {
        return
      }
      this.isLogoutNow = true
      Confirm({
        content: '确定退出当前帐号？',
        confirmText: '确定',
        confirm: async () => {
          await this.setUserLogout()
          this.isLogoutNow = false
        },
        cancel: () => {
          this.isLogoutNow = false
        }
      })
    },
    updateMobile(mobile) {
      this.$jumpTo('my-info-editMobile')
    }
  }
}
</script>
<style lang="scss" scoped>
.op-my-info-container {
  .head {
    &-container {
      position: relative;
    }
    &-back {
      position: absolute;
      left: 0;
      right: 0;
      height: 44px;
      padding: 0 10rpx;
      box-sizing: border-box;
      z-index: 1;
    }
    &-bg {
      height: 212rpx;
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
    &-content {
      height: 150rpx;
      transform: translateY(-50rpx);
      padding-left: 48rpx;
      &-image {
        width: 150rpx;
        height: 150rpx;
        border: 5rpx solid #fff;
        border-radius: 100%;
        background-color: #fff;
      }
      &-name {
        font-size: 36rpx;
        font-weight: 500;
        color: #333;
        margin-left: 24rpx;
      }
    }
  }
  .content-container {
    background-color: #fff;
    margin: 0 24rpx;
    border-radius: 16rpx;
    &.op-m-t-lg {
      margin-top: 24rpx;
    }
    /deep/ .u-cell-group {
      padding: 24rpx;
    }
    /deep/ .u-cell__body {
      padding: 30rpx 0;
    }
    /deep/ .u-cell__title-text {
      font-size: 30rpx;
      font-weight: 400;
      color: #333;
    }
    /deep/ .u-cell__value {
      font-size: 30rpx;
      font-weight: 400;
      color: #666;
    }
    /deep/ .u-line {
      border-bottom: 1rpx solid #f2f2f2 !important;
      border-top-color: #f2f2f2 !important;
      border-right-color: #f2f2f2 !important;
      border-left-color: #f2f2f2 !important;
    }
  }
}
</style>
