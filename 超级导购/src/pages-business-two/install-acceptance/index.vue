<template>
  <view class="container bottom-btn-safe-padding-bottom">
    <view class="module-list">
      <view class="module-item op-m-b-sm" v-for="(item, index) in moduleList" :key="index" @click="handleClick(item)">
        <sl-image-custom width="100%" mode="widthFix" :src="item.cover" bgColor="transparent"></sl-image-custom>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import env from '@/utils/env'
import { getOauth2AccessToken } from '@/utils/tools.js'
export default {
  components: {},
  data() {
    return {
      moduleList: [
        {
          title: '安装打卡',
          moduleType: 'install_punch',
          cover: 'MTDS/sale-tool-frontend/images/pages-business-two/install-acceptance/punch.png',
          appid: 'wx40520b8af519725b',
          pageType: 'installer'
        },
        {
          title: '安装审核',
          moduleType: 'install_check',
          cover: 'MTDS/sale-tool-frontend/images/pages-business-two/install-acceptance/check.png',
          h5Url: {
            UAT: `https://timstest.oppein.com/tims-h5/pages/index/index?type=customerInstallation&accessToken=${getOauth2AccessToken()}`,
            PRO: `https://timsapi.oppein.com/tims-h5/pages/index/index?type=customerInstallation&accessToken=${getOauth2AccessToken()}`
          }
        }
      ]
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    handleClick(item) {
      const openMiniProgramOptions = {
        appId: item.appid,
        path: item?.href || '',
        envVersion: env.envVersion,
        // envVersion: 'release',
        extraData: {
          pageType: item.pageType,
          userId: this.userInfo.id,
          userCode: this.userInfo.account,
          userName: this.userInfo.name,
          userPhone: this.userInfo.mobile
        },
        success: () => {},
        fail: () => {
          this.$Toast('小程序打开失败')
        }
      }
      switch (item.moduleType) {
        case 'install_punch':
          uni.navigateToMiniProgram(openMiniProgramOptions)
          break
        case 'install_check':
          this.$jumpTo({
            name: 'h5',
            params: {
              page: encodeURIComponent(item.h5Url[env.nodeEnvType]),
              title: item.title
            }
          })
          break
        default:
          break
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.container {
  .module-list {
    margin: 24rpx;
  }
}
</style>
