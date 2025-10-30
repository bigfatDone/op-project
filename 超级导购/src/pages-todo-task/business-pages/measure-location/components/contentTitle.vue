<template>
  <view class="content-title border">
    <div>
      <span v-if="required" class="op_required"></span>
      <span>{{ title }}</span>
      <slot name="tips"></slot>
    </div>
    <span class="right-text" @click="onClick" v-if="rightText" :style="{ color: rightTextColor, fontSize: rightTextFontSize }">
      {{ rightText }}
    </span>
    <slot name="right"></slot>
  </view>
</template>

<script>
export default {
  name: 'ContentTitle',
  props: {
    title: {
      type: [String, Number],
      default: ''
    },
    rightText: {
      type: [String, Number],
      default: ''
    },
    rightTextColor: {
      type: [String, Number],
      default: '#4378FF'
    },
    rightTextFontSize: {
      type: [String, Number],
      default: '28rpx'
    },
    required: {
      type: Boolean,
      default: false
    },
    rightOnClick: {
      type: Function,
      default: null
    }
  },
  methods: {
    onClick() {
      if (this.rightOnClick) {
        this.rightOnClick()
      } else {
        this.$emit('on-click')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.content-title {
  height: 100rpx;
  line-height: 100rpx;
  font-size: 28rpx;
  color: #333;
  font-weight: bole;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20rpx;
  background-color: white;
  .right-text {
    font-size: 20rpx;
    color: $u-type-primary;
  }
}
.border {
  border-bottom: solid 1px #f5f5f5;
}
.op_required:before {
  content: '*';
  color: red;
  margin-right: 2px;
  vertical-align: middle;
}
</style>
