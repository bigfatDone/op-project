<template>
  <view class="tool-container">
    <view
      class="tool-box"
      v-for="item in toolList"
      :key="item.type"
      @click="gotoPage(item)"
      :style="{ 'background-image': 'url(' + item.boxBg + ')' }"
    >
      <view class="op-flex">
        <view class="icon-box" :style="{ background: item.iconBg }">
          <sl-icon :name="item.icon" color="#fff" :size="60"></sl-icon>
        </view>
        <u-text :text="item.name" color="#fff" :size="18"></u-text>
      </view>
    </view>
  </view>
</template>

<script>
import env from '@/utils/env'
import { ACCESS_TOKEN } from '@/utils/_var'
import { mapGetters, mapActions } from 'vuex'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images`

export default {
  data() {
    return {}
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuHrefList']),
    toolList() {
      return [
        { name: '安装视频', icon: 'anzhuangshipin', type: 'installVideo', iconBg: '#652BDC', boxBg: this.installVideoBg },
        // {
        //   name: '安装打卡',
        //   icon: 'anzhuangdaka',
        //   type: 'installPunch',
        //   iconBg: '#0080E5',
        //   boxBg: this.installPunchBg,
        //   permission: 'https://massp{env}.oppein.com/constructionPunch'
        // },
        {
          name: '安装质量反馈',
          icon: 'wentidingdan',
          type: 'installFreeback',
          iconBg: '#e62885',
          boxBg: this.installFreebackBg
        }
      ]
    },
    installVideoBg() {
      return imageOssPath + '/my/installVideoBg.png?' + new Date().valueOf()
    },
    installPunchBg() {
      return imageOssPath + '/my/installPunchBg.png?' + new Date().valueOf()
    },
    installFreebackBg() {
      return imageOssPath + '/my/installFreebackBg.png?' + new Date().valueOf()
    }
  },
  methods: {
    ...mapActions(['checkUserMenuToPost']),
    async gotoPage(obj) {
      const installVideoJumpUrl = {
        UAT: 'https://h5uat.oppein.com/elebook1623899689307/elebook.html#/',
        PRO: 'https://h5.oppein.com/elebook1624328928214/elebook.html#/'
      }
      const installPunchJumpUrl = {
        UAT: `https://masspuat.oppein.com/constructionPunch`,
        PRO: `https://massp.oppein.com/constructionPunch`
      }
      const installFreebackJumpUrl = {
        UAT: `https://masspuat.oppein.com/qualityFeedback/index`,
        PRO: `https://massp.oppein.com/qualityFeedback/index`
      }
      switch (obj.type) {
        case 'installVideo':
          this.$jumpTo({
            name: 'h5',
            params: {
              page: installVideoJumpUrl[env.nodeEnvType],
              title: '跳转',
              opCollectId: 'sale-tool-page-h5-anzhuangshipin'
            }
          })
          break
        case 'installPunch':
          // 获取权限
          await this.checkUserMenuToPost({
            href: [installPunchJumpUrl[env.nodeEnvType]]
          })
          if (this.userMenuHrefList[installPunchJumpUrl[env.nodeEnvType]]) {
            const accessToken = this.$storage.getItem(ACCESS_TOKEN)
            // 订阅消息
            uni.requestSubscribeMessage({
              tmplIds: ['HbTvKbgG-E84AzIZajxngt1ffSIuYC4vmkLbnLIa68Q'],
              fail: (err) => {
                console.log(err)
              },
              complete: () => {
                this.$jumpTo({
                  name: 'h5',
                  params: {
                    page: encodeURIComponent(
                      `${installPunchJumpUrl[env.nodeEnvType]}?isIndex=yes&token=${accessToken}&AccessToken=${accessToken}`
                    ),
                    title: '跳转',
                    opCollectId: 'sale-tool-page-h5-anzhuangdaka'
                  }
                })
              }
            })
          } else {
            this.$Toast('当前账号无权限访问，请联系商场管理员开通权限')
          }
          break
        case 'installFreeback':
          this.$jumpTo({
            name: 'h5',
            params: {
              page: installFreebackJumpUrl[env.nodeEnvType],
              title: '跳转',
              opCollectId: 'sale-tool-page-h5-anzhuangfankui'
            }
          })
          break
        default:
      }
    }
  },
  onLoad(query) {
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
  }
}
</script>

<style lang="scss" scoped>
.tool-container {
  padding: 40rpx 16rpx 0;
  border-radius: 16px;
}
.tool-box {
  border-radius: 16rpx;
  overflow: hidden;
  box-sizing: border-box;
  padding: 52rpx 50rpx;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
.icon-box {
  text-align: center;
  box-sizing: border-box;
  border-radius: 50%;
  margin-right: 47rpx;
  padding: 34rpx;
}
</style>
