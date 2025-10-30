<template>
  <view>
    <sl-collapse title="操作轨迹" icon="jibengerenxinxi" iconColor="#fff" iconSize="24rpx" :showLine="true" @change="collapseChange">
      <template #icon>
        <u-image width="40rpx" height="40rpx" mode="heightFix" :src="imgUrl"></u-image>
      </template>
      <template #content>
        <template v-if="showLine">
          <view class="settlement-info op-flex op-flex-column">
            <view class="process-panel">
              <template v-if="operateTrailList.length">
                <u-steps
                  :current="operateTrailList.length"
                  direction="column"
                  activeIcon="checkmark-circle-fill"
                  inactiveIcon="·"
                  activeColor="#4378FF"
                  inactiveColor="#e5e5e5"
                >
                  <u-steps-item v-for="(item, index) in operateTrailList" :key="index" class="op-p-t-lg">
                    <view slot="desc" class="step-content">
                      <view class="step-title op-flex">
                        {{ item.businessName }}
                      </view>
                      <view class="step-desc op-flex op-flex-column op-flex-between">
                        <view class="op-flex-row" v-if="item.creator">
                          操作人：{{ item.creator }}
                          <view v-if="item.positionName">（{{ item.positionName }}）</view>
                        </view>
                        <view v-if="item.createTime">操作时间：{{ formatDate(item.createTime, 'yyyy-MM-dd HH:mm:ss') }}</view>
                      </view>
                    </view>
                  </u-steps-item>
                </u-steps>
              </template>
            </view>
          </view>
        </template>
      </template>
    </sl-collapse>
  </view>
</template>
<script>
import { formatDate } from '@/utils/tools'
import env from '@/utils/env'
export default {
  props: {
    operateTrailList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      imgUrl: `${env.ossCdnUrl}/MTDS/broker/images/caozuoguiji.png`,
      showLine: false
    }
  },

  methods: {
    formatDate: formatDate,
    collapseChange() {
      this.showLine = !this.showLine
    }
  },
  onLoad() {}
}
</script>
<style lang="scss" scoped>
.settlement-info {
  padding: 0 24rpx 25rpx 24rpx;

  .process-panel {
    /deep/ .u-steps-item__line--column {
      left: 16rpx !important;
      width: 6rpx !important;
      background: #efefef !important;
      border-radius: 4rpx !important;
    }
    .steps-icon {
      width: 16rpx;
      height: 16rpx;
      background: #e7e7e7;
      border: 5rpx solid #d1dcf8;
      border-radius: 50%;
    }
    .steps-active {
      background: #4378ff;
    }
    .step-content {
      .step-title {
        font-weight: 400;
        font-size: 28rpx;
        color: #333333;
        margin-bottom: 12rpx;
      }
      .step-desc {
        font-weight: 400;
        font-size: 24rpx;
        color: #999999;
        letter-spacing: 0;
      }
    }
  }
}
</style>
