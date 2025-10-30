<template>
  <view class="no_data" :style="{ backgroundColor, minHeight }" v-if="imgNoCdn">
    <view class="op_padding_tb2" v-if="isLoading">
      <image class="loading" :src="imgNoCdn + 'miniprogram/userCenter/common/loading.gif'" />
      <div class="title" v-if="isLoadingTitle">{{ loadingTips }}</div>
    </view>
    <template v-else-if="$slots.content && !errorType">
      <slot name="content"></slot>
    </template>
    <template v-else>
      <image :src="imgNoCdn + noDataUrl" mode="aspectFill" v-if="imgNoCdn && hasImg"></image>
      <view class="no_data-title" v-if="errorTypeMessage.title">{{ errorTypeMessage.title }}</view>
      <view class="no_data-desc">{{ errorTypeMessage.desc }}</view>
    </template>
  </view>
</template>

<script>
import CommonMixin from '../static/mixins/CommonMixin'
export default {
  name: 'NoData',
  components: {},
  mixins: [CommonMixin],
  props: {
    hasImg: {
      type: Boolean,
      default: true
    },
    title: {
      type: String,
      default: () => {
        return ''
      }
    },
    isLoadingTitle: {
      type: Boolean,
      default: true
    },
    desc: {
      type: String,
      default: () => {
        return '暂无数据哦!'
      }
    },
    backgroundColor: {
      type: String,
      default: '#f1f3f5'
    },
    type: {
      type: String,
      default: () => {
        return 'noData'
      }
    },
    errorType: {
      type: String,
      default: () => {
        return ''
      }
    },
    isLoading: {
      type: Boolean,
      default: true
    },
    residueHeight: {
      type: [String, Number],
      default: '0'
    },
    minHeightRpx: {
      type: String,
      default: ''
    }
  },
  computed: {
    minHeight() {
      if (this.minHeightRpx) {
        return this.minHeightRpx
      }
      if (!this.residueHeight) {
        return '500rpx'
      }
      return this.residueHeight === '0' ? 'calc(100vh)' : `calc(100vh - ${this.residueHeight})`
    },
    errorTypeMessage() {
      switch (this.errorType) {
        case 'DATA':
          return {
            title: this.loadingTips,
            desc: '请耐心等待或稍后重试'
          }
        case 'NET_WORK':
          return {
            title: '服务竟然出错了',
            desc: '网络错误，请稍后再试'
          }
        default:
          return {
            title: this.title || '',
            desc: this.desc || this.noDataTips
          }
      }
    }
  },
  methods: {
    navigateBack() {
      uni.navigateBack()
    }
  }
}
</script>

<style lang="scss">
@import '../scss/iconfont.css';
@import '../scss/base_reset.css';
@import '../scss/op_flex.scss';
@import '../scss/op_base.scss';
.no_data {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 100%;
  text-align: center;
  .title {
    color: #999999;
  }
  .loading {
    width: 60rpx;
    height: 60rpx;
  }
  image {
    width: 430rpx;
    height: 310rpx;
    margin-bottom: 68rpx;
  }
  &-title {
    font-size: 32rpx;
    font-weight: 500;
    line-height: 32rpx;
    margin-bottom: 24rpx;
    color: $uni-text-color;
  }
  &-desc {
    color: #999999;
    font-size: 24rpx;
    font-weight: 400;
  }
}
</style>
