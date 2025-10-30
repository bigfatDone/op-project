<template>
  <sl-menu-button-left-area>
    <view class="op-global-search">
      <!-- #ifdef MP-WEIXIN -->
      <view class="search-back" v-if="showBack" @click="goBack">
        <u-icon name="arrow-left" size="24" color="#000"></u-icon>
      </view>
      <!-- #endif -->
      <view class="search-container" :class="[type, { border }]" @click="confirm">
        <view class="left"><u-icon name="search" :color="type === 'white' ? '#666' : '#fff'" size="26"></u-icon></view>
        <view class="center">{{ placeholder }}</view>
        <!-- <view class="right">{{ rightText }}</view> -->
      </view>
    </view>
  </sl-menu-button-left-area>
</template>

<script>
import { objectToStyle, isFunction } from '@/utils/tools.js'
export default {
  props: {
    // 主题颜色 默认 white 可选 black
    type: {
      type: String,
      default: 'white'
    },
    // 提示内容
    placeholder: {
      type: String,
      default: '案例/装修话题/产品/楼盘/小区'
    },
    // 右边按钮文案
    rightText: {
      type: String,
      default: '搜索'
    },
    // 右边按钮点击事件
    confirmFn: {
      type: Function,
      default: null
    },
    // 是否显示返回按钮
    showBack: {
      type: Boolean,
      default: false
    },
    businessType: {
      type: String,
      default: 'TEMPLATE_CASE'
    },
    border: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {}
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
        height: menuButtonObject.height + 'px',
        width: systemInfo.screenWidth - menuButtonObject.width - (systemInfo.screenWidth - menuButtonObject.right) - 24 + 'px'
      })
      /* #endif */
      // h5
      /* #ifdef H5 */
      style = objectToStyle({
        position: 'fixed',
        zIndex: 10000,
        left: '24rpx',
        top: '20rpx',
        height: '70rpx',
        width: 'calc(100% - 48rpx)'
      })
      /* #endif */
      return style
    }
  },
  methods: {
    confirm() {
      if (isFunction(this.confirmFn)) {
        this.confirmFn()
      } else {
        this.$jumpTo({
          name: 'overall-search',
          params: {
            type: this.businessType
          }
        })
      }
    },
    goBack() {
      this.$back()
    }
  }
}
</script>
<style lang="scss" scoped>
.op-global-search {
  height: 100%;
  display: flex;
  align-items: center;
  .search {
    &-back {
      margin-right: 24rpx;
    }
    height: 100%;
    &-container {
      flex: 1;
      border-radius: 999rpx;
      height: 100%;
      display: flex;
      align-items: center;
      padding: 0 8rpx 0 12rpx;
      justify-content: space-between;
      box-sizing: border-box;
      font-size: 30rpx;
      position: relative;
      .left {
        padding-right: 12rpx;
      }
      .center {
        flex: 1;
        font-size: 24rpx;
        color: #fff;
        font-weight: 400;
      }
      .right {
        padding: 0 20rpx;
        color: $u-primary;
        font-size: 24rpx;
        line-height: 44rpx;
        color: #4378ff;
        border-radius: 26rpx;
        text-align: center;
      }
      &.white {
        background-color: rgba(255, 255, 255, 0.6);
        .center {
          color: #666;
        }
        .right {
          background-color: #c6d6ff;
        }
      }
      &.black {
        background: rgba(0, 0, 0, 0.3);
        .center {
          color: #ffffff;
        }
        .right {
          background-color: #c6d6ff;
        }
      }
      &.border::after {
        content: '';
        position: absolute;
        bottom: -1rpx;
        left: -1rpx;
        width: 200%;
        height: 200%;
        display: block;
        transform: scale(0.5);
        transform-origin: left bottom;
        border-radius: 999rpx;
      }
      &.border.white::after {
        border: 1rpx solid rgba(0, 0, 0, 0.1);
      }
      &.border.black::after {
        border: 1rpx solid rgba(255, 255, 255, 0.5);
      }
    }
  }
}
</style>
