<template>
  <div class="card-wrap" :style="[customStyle]">
    <div v-if="showHead" class="op-flex card-header">
      <div class="title op-flex-1 u-line-1">
        {{ title }}
        <span v-if="subTitle" class="sub-title">{{ subTitle }}</span>
      </div>
      <div v-if="linkText" class="title-link op-flex-xy-center" @click="clickLink">
        <span>{{ linkText }}</span>
        <u-icon v-if="showLinkIcon" class="op-m-l-10" name="arrow-right" color="#6A6A6A" size="28rpx"></u-icon>
      </div>
    </div>
    <!-- <div v-if="countDown" class="count-down op-flex op-flex-items-center">
      <span class="op-m-r-10">倒计时</span>
      <u-count-down :time="countDown" format="HH:mm:ss" autoStart millisecond @change="onChange">
        <view class="time op-flex" v-if="timeData">
          <view class="time__custom">
            <text class="time__custom__item">{{ timeData.hours > 10 ? timeData.hours : '0' + timeData.hours }}</text>
          </view>
          <text class="time__doc">时</text>
          <view class="time__custom">
            <text class="time__custom__item">{{ timeData.minutes > 10 ? timeData.minutes : '0' + timeData.minutes }}</text>
          </view>
          <text class="time__doc">分</text>
          <view class="time__custom">
            <text class="time__custom__item">{{ timeData.seconds > 10 ? timeData.seconds : '0' + timeData.seconds }}</text>
          </view>
          <text class="time__doc">秒</text>
        </view>
      </u-count-down>
    </div> -->
    <slot name="body"></slot>
  </div>
</template>

<script>
export default {
  props: {
    title: {
      type: String,
      default: ''
    },
    subTitle: {
      type: String,
      default: ''
    },
    linkText: {
      type: String,
      default: ''
    },
    showLinkIcon: {
      type: Boolean,
      default: true
    },
    countDown: {
      type: Number,
      default: 0
    },
    customStyle: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      timeData: null
    }
  },
  computed: {
    showHead() {
      return !!(this.title || this.linkText)
    }
  },
  methods: {
    clickLink() {
      this.$emit('clickLink')
    },
    onChange(e) {
      this.timeData = e
    }
  }
}
</script>

<style scoped lang="scss">
.card-wrap {
  padding: 37rpx 27rpx;
  border-radius: 30rpx;
  position: relative;
  background: #fff;
  .title {
    color: #131313;
    font-size: 36rpx;
    font-weight: bold;
    letter-spacing: 2rpx;
    .sub-title {
      position: relative;
      margin-left: 10rpx;
      padding-left: 10rpx;
      color: #282828;
      font-size: 28rpx;
    }
    .sub-title::before {
      position: absolute;
      top: 0;
      left: 0;
      display: block;
      width: 2rpx;
      height: 100%;
      content: '';
      background: #282828;
    }
  }
  .title-link {
    color: #6a6a6a;
    font-size: 28rpx;
  }
  .count-down {
    margin-top: 10rpx;
    font-size: 24rpx;
  }
}
.time {
  align-items: center;

  &__custom {
    margin-top: 4px;
    width: 22px;
    height: 22px;
    background-color: #131313;
    border-radius: 4px;
    /* #ifndef APP-NVUE */
    display: flex;
    /* #endif */
    justify-content: center;
    align-items: center;

    &__item {
      color: #fff;
      font-size: 12px;
      text-align: center;
    }
  }

  &__doc {
    color: #131313;
    padding: 0px 4px;
  }

  &__item {
    color: #606266;
    font-size: 15px;
    margin-right: 4px;
  }
}
</style>
