<template>
  <view class="package-detail__more-functions package-detail__card op-m-t-50 op-p-x-lg">
    <view class="package-detail__head">
      <view class="package-detail__head-bg op-flex-xy-center">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="imageConfig.pricePackageTitleGg"
          bgColor="transparent"
          width="390rpx"
          height="100rpx"
        ></sl-image-custom>
        <view class="package-detail__head-title">更多功能</view>
      </view>
    </view>

    <view class="more-functions__content op-flex-xy-center op-flex-between op-flex-wrap">
      <view
        class="module-item op-flex-xy-center"
        :style="{ 'background-color': moduleItem.bgColor }"
        v-for="(moduleItem, moduleIndex) in moduleList"
        :key="moduleIndex"
        @click="moduleClick(moduleItem)"
      >
        <sl-icon :name="moduleItem.icon" color="#FFF" size="20"></sl-icon>
        <view class="module-item-name">
          {{ moduleItem.title }}
        </view>
      </view>
    </view>

    <PriceGuidance ref="guidancePopupRef"></PriceGuidance>
  </view>
</template>

<script>
import env from '@/utils/env'
import { mapGetters, mapActions } from 'vuex'
import { btnCollector } from '@/utils/tools'
import { imageConfig } from '@/pages-price-package/static/config'
import PriceGuidance from '@/pages/components/price-guidance'
export default {
  components: { PriceGuidance },
  prop: {
    designPermission: {
      type: Boolean,
      default: false
    },
    quotePermission: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      imageConfig,
      moduleList: [
        {
          title: '智能设计',
          routeName: 'zhinengsheji',
          icon: 'taocan-zhinengsheji',
          permission: 'sale-tool-frontend/design',
          bgColor: '#E38B74'
        },
        {
          title: '快速报价',
          routeName: 'quoted-transition',
          icon: 'taocan-kuaisubaojia',
          permission: 'sale-tool-frontend/design',
          bgColor: '#71D1DA'
        },
        {
          title: '更多案例',
          routeName: 'group-case',
          icon: 'taocan-gengduoanli',
          permission: '',
          bgColor: '#DDAB75'
        },
        {
          title: '了解欧派',
          routeName: 'brand-strength"',
          icon: 'taocan-lejieoupai',
          permission: 'sale-tool-frontend/brand-culture',
          bgColor: '#A9CE7D'
        }
      ]
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'workPermissionsMapList']),
    // 登录用户为集团人员 并且不在营销线下
    isGroupNotMarketingLine() {
      return this?.userInfo?.isGroupNotMarketingLine
    }
  },
  methods: {
    ...mapActions(['getWorkUcPermissions']),
    // 判断权限以及登录状态
    async verifyStatus({ role, permission }) {
      return new Promise(async (resolve) => {
        // 判断是否存在UC配置权限
        if (permission) {
          await this.getWorkUcPermissions()
          if (!this.workPermissionsMapList[permission]) {
            this.$Toast('功能正在开发中，敬请期待')
            return resolve({ verify: false })
          }
        }
        resolve({ verify: true })
      })
    },
    // 模块跳转
    async moduleClick(item) {
      const { routeName } = item

      if (!item) {
        return
      }

      // 智能设计
      if (routeName === 'zhinengsheji') {
        const h5Url = `${env.aiDesignUrl}/#/design/draw-room?sourceApp=sale-tool`

        this.handleJumpTo(
          { ...item, isH5: true, routeName: h5Url, title: '智能设计', opCollectId: 'sale-tool-page-h5-zhinengsheji' },
          'design'
        )
        return
      }

      // 快速报价
      if (routeName === 'quoted-transition') {
        this.$refs.guidancePopupRef.initPopup('quoted-transition', { jumpRoute: true })
        return
      }

      this.handleJumpTo(item)
    },
    // 跳转
    async handleJumpTo(item) {
      const { verify } = await this.verifyStatus({ permission: item?.permission, role: item?.role })
      if (!verify) {
        return
      }

      if (!item.routeName) {
        console.error('handleJumpTo', '路由不存在')
        return
      }

      // 点击事件埋点
      await btnCollector(`sale-tool-cupboard-package-${item.routeName}`)

      // H5嵌入跳转
      if (item.isH5) {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${item.routeName}`),
            title: item.title,
            opCollectId: item?.opCollectId || ''
          }
        })
        return
      }

      // 根据路由name跳转
      this.$jumpTo({ name: item.routeName })
    }
  }
}
</script>
<style lang="scss" scoped>
.package-detail__more-functions {
  position: relative;
  min-height: 200rpx;
  .more-functions__content {
    padding-top: 60rpx;
  }
  .module-item {
    border-radius: 4rpx;
    width: calc((100% - 10rpx) / 2);
    padding: 36rpx 0;
    margin-top: 24rpx;
    .module-item-name {
      font-size: 36rpx;
      font-weight: 500;
      color: #fff;
      line-height: 1;
      margin-left: 12rpx;
    }
  }
}
</style>
