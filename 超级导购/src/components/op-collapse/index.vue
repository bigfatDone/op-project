<template>
  <view class="collapse-item" :style="toCustomStyle">
    <view class="collapse-head" v-if="!hiddenHead">
      <view class="collapse-head-left">
        <view class="icon" v-if="$slots.icon || icon">
          <view v-if="$slots.icon">
            <slot name="icon"></slot>
          </view>
          <view v-else-if="icon" :style="toIconStyle">
            <sl-icon :name="icon" :size="iconSize" :color="iconColor"></sl-icon>
          </view>
        </view>
        <view class="slot-title" v-if="$slots.title">
          <slot name="title"></slot>
        </view>
        <view class="title" :style="toTitleStyle" v-else-if="title">
          <text class="op-m-r-10">{{ title || '' }}</text>
          <text class="required" v-if="required">*</text>
        </view>
      </view>
      <view v-if="$slots.right">
        <slot name="right"></slot>
      </view>
      <view class="collapse-head-right" v-if="showRight">
        <slot name="rightIcon"></slot>
        <view class="toggle" @click="collapseToggle">
          <view class="text">{{ toggle ? '收起' : '展开' }}</view>
          <u-icon :name="toggle ? 'arrow-up' : 'arrow-down'" size="12"></u-icon>
        </view>
      </view>
    </view>
    <view v-if="$slots.line">
      <slot name="line"></slot>
    </view>
    <view v-if="$slots.content">
      <view v-if="showLine || toggle">
        <u-transition :show="showLine || toggle">
          <slot name="content"></slot>
        </u-transition>
      </view>
    </view>
  </view>
</template>

<script>
import { objectToStyle } from '@/utils/tools'
export default {
  props: {
    customStyle: {
      type: Object,
      default: () => {
        return {
          margin: '16rpx 24rpx 0'
        }
      }
    },
    // 隐藏头部
    hiddenHead: {
      type: Boolean,
      default: false
    },
    // sl-icon属性太多，只添加3项
    icon: {
      type: String,
      default: ''
    },
    iconColor: {
      type: String,
      default: '#4378ff'
    },
    iconSize: {
      type: [String, Number],
      default: '16'
    },
    iconStyle: {
      type: Object,
      default: () => {
        return {
          width: '48rpx',
          height: '48rpx',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          background: '#39CE89'
        }
      }
    },
    title: {
      type: String,
      default: ''
    },
    titleStyle: {
      type: Object,
      default: () => {
        return {}
      }
    },
    required: {
      type: Boolean,
      default: false
    },
    // 是否显示右边控制展示
    showRight: {
      type: Boolean,
      default: true
    },
    // 当showLine为真时，固定显示content，不控制组件内的toggle,转为触发父组件的change方法
    showLine: {
      type: Boolean,
      default: false
    },
    showContent: {
      type: Boolean,
      default: false
    },
    // 控制默认是展开还是收起
    toggler: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      toggle: false
    }
  },
  computed: {
    toCustomStyle() {
      return objectToStyle(this.customStyle)
    },
    toIconStyle() {
      return objectToStyle(this.iconStyle)
    },
    toTitleStyle() {
      return objectToStyle(this.titleStyle)
    }
  },
  mounted() {
    if (this.toggler) {
      this.toggle = this.toggler
    }
  },
  methods: {
    collapseToggle() {
      this.$emit('change', this.toggle)
      this.toggle = !this.toggle
    }
  }
}
</script>

<style lang="scss" scoped>
.collapse-item {
  background: #fff;
  border-radius: 12rpx;
  overflow: hidden;
  box-sizing: border-box;
}
.collapse-head {
  padding: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  &-left {
    display: flex;
    align-items: center;
    flex: 1;
    .slot-title {
      width: 100%;
    }
    .icon {
      margin-right: 24rpx;
    }
    .title {
      font-size: 34rpx;
      font-weight: 600;
      color: #333;
      display: flex;
      align-items: center;
      line-height: 48rpx;
    }
    .required {
      color: red;
    }
  }
  &-right {
    display: flex;
    align-items: center;
    color: #999;
    font-size: 24rpx;
    font-weight: 400;
    .toggle {
      display: flex;
      align-items: center;
      white-space: nowrap;
      margin-left: 24rpx;
    }
    .text {
      margin-right: 8rpx;
    }
  }
}
</style>
