<template>
  <view class="area" :style="searchStyle">
    <!-- #ifdef MP-WEIXIN -->
    <view class="area-back" :class="{ 'round-back': roundBack }" v-if="showBack" @click="goBack">
      <u-icon name="arrow-left" :size="iconSize" :color="backColor"></u-icon>
    </view>
    <!-- #endif -->
    <!-- #ifdef MP-WEIXIN -->
    <view class="area-back" :class="{ 'round-back': roundBack }" v-if="homeBack" style="margin-left: 10rpx" @click="goBackHome">
      <u-icon name="home" :size="iconSize" :color="backColor"></u-icon>
    </view>
    <!-- #endif -->
    <view class="area-main"><slot></slot></view>
  </view>
</template>

<script>
import { objectToStyle } from '@/utils/tools.js'
import { jumpTo } from '@/utils/uniapi.js'
export default {
  props: {
    height: {
      type: Number,
      default: 0
    },
    showBack: {
      type: Boolean,
      default: false
    },
    roundBack: {
      type: Boolean,
      default: false
    },
    homeBack: {
      type: Boolean,
      default: false
    },
    backColor: {
      type: String,
      default: '#666'
    },
    iconSize: {
      type: String,
      default: '24'
    }
  },
  data() {
    return {
      sourceData: {}
    }
  },
  computed: {
    searchStyle() {
      let style = {}
      // 小程序
      /* #ifdef MP-WEIXIN */
      const menuButtonObject = wx.getMenuButtonBoundingClientRect()
      const systemInfo = uni.getSystemInfoSync()
      style = objectToStyle({
        position: 'fixed',
        zIndex: 10000,
        left: '24rpx',
        top: menuButtonObject.top + 'px',
        height: (this.height || menuButtonObject.height) + 'px',
        width: systemInfo.screenWidth - menuButtonObject.width - (systemInfo.screenWidth - menuButtonObject.right) - 24 + 'px'
      })
      /* #endif */
      // h5
      /* #ifdef H5 */
      style = objectToStyle({
        width: '100%',
        padding: '24rpx',
        boxSizing: 'border-box'
      })
      /* #endif */
      return style
    }
  },
  methods: {
    goBack() {
      this.sourceData = {
        ...this.$storage.getItem('sourceData')
      }
      const pages = getCurrentPages() //获取加载的页面
      const currentPage = pages[pages.length - 1] //获取当前页面的对象
      this.sourceData.pageFrom = currentPage.route
      // 从小程序订阅消息进来
      if (this.sourceData.scene && [1107, 1014].includes(this.sourceData.scene)) {
        if (this.sourceData.query) {
          let routeName = ''
          if (this.sourceData.pageFrom === 'pages-case/case/info/index') {
            if (this.sourceData.query.biType === 'template-case' && this.sourceData.query.businessType === 'TEMPLATE_CASE') {
              // 总部展厅
              routeName = 'template-case'
            } else if (this.sourceData.query.biType === 'group-case' && this.sourceData.query.businessType === 'DESIGN_CASE') {
              // 精品
              routeName = 'group-case'
            } else if (this.sourceData.query.biType === 'local-case' && this.sourceData.query.businessType === 'LOCAL_CASE') {
              // 本地
              routeName = 'local-case'
            }
          } else if (this.sourceData.pageFrom === 'pages-material/home/detail') {
            if (this.sourceData.query.businessType === 'PRODUCT' || this.sourceData.query.businessType === 'product') {
              // 产品
              routeName = 'good-things'
            } else {
              // 装修话题
              routeName = 'material-home'
            }
          } else if (
            this.sourceData.pageFrom === 'pages-my/material-depot/material/detail' ||
            this.sourceData.pageFrom === 'pages-material/domestic-appliance/detail'
          ) {
            routeName = 'good-things' // 产品
          }
          if (routeName === 'good-things') {
            // 产品
            jumpTo({ name: 'good-things' })
          } else {
            this.$jumpTo({
              name: routeName,
              type: 'redirectTo'
            })
          }
          this.$storage.removeItem('sourceData')
        }
      } else {
        this.$back()
      }
    },
    goBackHome() {
      // 强制跳转首页
      this.$jumpTo({ name: 'home', type: 'reLaunch' })
    }
  }
}
</script>

<style lang="scss" scoped>
.area {
  display: flex;
  align-items: center;
  height: 100%;
  .area-back {
    padding-right: 24rpx;
    z-index: 1111;
  }
  .round-back {
    padding: 10rpx;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.45);
  }
  .area-main {
    flex: 1;
    height: 100%;
    width: 100%;
  }
}
</style>
