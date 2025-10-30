<template>
  <view class="op_col_12 op-flex op-flex-column no_data_box" :style="{ minHeight }">
    <view class="op-flex-1 op-flex-xy-center" v-if="!isLoadEnd">
      <image class="loading" :src="handlePath(loadingLogo)" />
      <div class="no_data_title">{{ loadingTips }}</div>
    </view>
    <template v-else>
      <view class="op-flex-1 op-flex-xy-center" v-if="hasImg">
        <img class="no_data_img" :src="handlePath(noDataUrl)" />
      </view>
      <view class="op-flex-1 op-flex-xy-center no_data_title">
        {{ title || noDataTips }}
      </view>
    </template>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
export default {
  mixins: [CommonMixin],
  props: {
    title: {
      type: String,
      default: ''
    },
    hasImg: {
      type: Boolean,
      default: true
    },
    isLoadEnd: {
      type: Boolean,
      default: false
    },
    minHeightRpx: {
      type: String,
      default: '500rpx'
    }
  },
  data() {
    return {
      loadingTips: '数据加载中...',
      noDataTips: '暂无数据',
      noDataUrl: '/miniprogram/userCenter/common/noData.png',
      loadingLogo: '/miniprogram/userCenter/common/loading.gif'
    }
  },
  computed: {
    minHeight() {
      return this.minHeightRpx || 'calc(100vh)'
    }
  },
  methods: {
    handlePath
  }
}
</script>
<style lang="scss">
.no_data_box {
  padding: 50rpx 0;
  .loading {
    width: 60rpx;
    height: 60rpx;
  }
  .no_data_img {
    width: 430rpx;
    height: 310rpx;
  }
  .no_data_title {
    font-size: 28rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666666;
    line-height: 40rpx;
  }
}
</style>
