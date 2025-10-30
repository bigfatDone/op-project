<template>
  <u-popup
    :show="showScreen"
    :closeOnClickOverlay="true"
    :safeAreaInsetBottom="false"
    @close="closeScreen"
    mode="bottom"
    bgColor="rgba(0,0,0,0.3)"
  >
    <view class="popup-close-box" @click="closeScreen" :style="closeStyle">
      <view class="popup-close">
        <u-icon name="close" size="25" color="#fff"></u-icon>
      </view>
    </view>
    <view class="screen-all" :style="screenStyle">
      <u-collapse ref="collapse" :border="false" :value="['1', '2']">
        <u-collapse-item :border="false" title="一级菜单" name="1">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in announcementCategories"
              :key="index"
              class="option"
              :class="{ active: item.id === params.one }"
              :style="{ fontSize: calculateFontSize(item.name) }"
              @click="checkedOptions('radio', 'one', item.id)"
            >
              {{ item.name }}
            </view>
          </view>
        </u-collapse-item>
        <u-collapse-item :border="false" title="二级菜单" name="2" v-if="params.one !== 'all'">
          <view class="screen-options op-flex-xy-center op-flex-start op-flex-wrap">
            <view
              v-for="(item, index) in notificationClassification"
              :key="index"
              class="option"
              :class="{ active: item.id === params.two }"
              :style="{ fontSize: calculateFontSize(item.name) }"
              @click="checkedOptions('radio', 'two', item.id)"
            >
              {{ item.name }}
            </view>
          </view>
        </u-collapse-item>
      </u-collapse>
    </view>
    <view class="screen-handle">
      <view class="button reset-button" @click="reset">清空</view>
      <view class="button confirm-button" @click="confirm">确定</view>
    </view>
  </u-popup>
</template>
<script>
import { objectToStyle } from '@/utils/tools'
export default {
  props: {
    announcementCategories: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      showScreen: false,
      params: {
        one: 'all',
        two: 'all'
      }
    }
  },
  computed: {
    screenStyle() {
      const menuButtonObject = wx.getMenuButtonBoundingClientRect()
      const offsetTop = menuButtonObject.top + menuButtonObject.height + 10 + 'px'
      return objectToStyle({
        height: `calc(100vh - 120rpx - ${offsetTop})`,
        borderRadius: '28rpx 28rpx 0 0 ',
        overflow: 'hidden',
        overflowY: 'auto',
        padding: '24rpx 10rpx 0 10rpx',
        boxSizing: 'border-box'
      })
    },
    closeStyle() {
      const menuButtonObject = wx.getMenuButtonBoundingClientRect()
      const offsetTop = menuButtonObject.top + menuButtonObject.height + 10 + 'px'
      return objectToStyle({
        padding: `${menuButtonObject.top}px 0 0 10px`,
        height: offsetTop
      })
    },
    notificationClassification({ params, announcementCategories }) {
      if (params.one) {
        const find = announcementCategories?.find((item) => item.id === params.one)
        const children = find?.children || []
        if (children.length && children[0].name !== '全部') {
          children.unshift({ id: 'all', name: '全部', menuId: '' })
        }
        return children
      }
      return []
    }
  },
  watch: {
    notificationClassification: {
      handler(n) {
        this.$nextTick(() => {
          this.$refs.collapse.init()
        })
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    show(params) {
      console.log(params)
      Object.keys(this.params).forEach((key) => {
        console.log(key, params[key])
        // params[key] && (this.params[key] = params[key])
        // if ()
        this.params[key] = params[key]
      })
      // console.log(params, this.announcementCategories)
      this.showScreen = true
    },
    closeScreen() {
      this.showScreen = false
      this.$emit('close')
    },
    checkedOptions(type, key = null, value = null) {
      // 单选
      if (type === 'radio') {
        if (this.params[key] === value) {
          this.params[key] = 'all'
        } else {
          this.params[key] = value
          if (key === 'one') {
            this.params.two = 'all'
          }
        }
      }
    },
    reset() {
      this.params = {
        one: 'all',
        two: 'all'
      }
      // this.$emit('reset', this.params)
    },
    confirm() {
      this.showScreen = false
      this.$emit('confirm', this.params)
    },
    // 根据字数计算字体大小
    calculateFontSize(str) {
      const fontSize = '22rpx'
      // if (str && str.length > 5) {
      //   fontSize = '20rpx'
      // }
      // if (str && str.length > 6) {
      //   fontSize = '18rpx'
      // }
      return fontSize
    }
  }
}
</script>
<style lang="scss" scoped>
.popup-close-box {
  width: 100%;
  padding: 0 20rpx;
  box-sizing: border-box;
  .popup-close {
    display: inline-block;
    padding: 10rpx;
    border-radius: 50rpx;
    background: rgba(0, 0, 0, 0.4);
  }
}
.screen-all {
  background: #fff;
  overflow-y: auto;
  /deep/ .u-collapse-item__content__text {
    padding: 36rpx 0 24rpx 0 !important;
  }
  .screen-options {
    .option {
      box-sizing: border-box;
      padding: 0 10rpx;
      width: 47%;
      margin: 0 1.5% 16rpx 1.5%;
      height: 70rpx;
      line-height: 70rpx;
      text-align: center;
      font-size: 24rpx;
      font-weight: 400;
      color: #666;
      background: #eee;
      border-radius: 38rpx;
    }
    .active {
      background: #e9f1fc;
      color: #4378ff;
    }
  }
  .screen-time-options {
    .screen-option {
      box-sizing: border-box;
      padding: 0 10rpx;
      width: 49%;
      height: 70rpx;
      line-height: 70rpx;
      text-align: center;
      font-size: 24rpx;
      font-weight: 400;
      color: #666;
      background: #eee;
      border-radius: 38rpx;
    }
  }
}
.screen-handle {
  background: #fff;
  height: 120rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  .button {
    width: 40%;
    height: 80rpx;
    line-height: 80rpx;
    border-radius: 40rpx;
    text-align: center;
    font-size: 32rpx;
    font-weight: 400;
  }
  .confirm-button {
    background: #3278ff;
    color: #fff;
  }
  .reset-button {
    color: #3278ff;
    background: #d2deff;
    margin-right: 20rpx;
  }
}
</style>
