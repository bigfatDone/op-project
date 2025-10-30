<template>
  <view class="rule-steps">
    <view class="rule-step" v-for="(item, index) in commissionNodeRatioList" :key="index">
      <view class="rule-step__header">
        <view class="rule-step__icon is-dot"><view class="rule-step__dot"></view></view>
        <view class="rule-step__line" v-if="index + 1 !== commissionNodeRatioList.length"></view>
      </view>
      <view class="rule-step__content">
        <view class="op-flex op-flex-y-center op-flex-between">
          <view class="rule-step__title">
            {{ item.settleNodeName }}
          </view>
          <view class="rule-step__type">{{ item.settleTypeName || '' }}</view>
        </view>
        <view class="rule-step__tips" v-if="item.description">{{ item.description }}</view>
        <view class="rule-step__description op-flex op-flex-y-center op-flex-wrap">
          <view class="rule-step__description-item">
            总结算金额/比例
            <text>{{ item.settleValue }}{{ getUnit(item) }}</text>
          </view>
          <view class="rule-step__description-item">
            个人佣金比例
            <text>{{ item.personalCommissionRatio }}{{ getUnit(item) }}</text>
          </view>
          <view class="rule-step__description-item" v-if="item.currentDepartmentCommissionRatio">
            本部门佣金比例
            <text>{{ item.currentDepartmentCommissionRatio }}{{ getUnit(item) }}</text>
          </view>
          <view class="rule-step__description-item">
            企业佣金比例
            <text>{{ item.enterpriseCommissionRatio }}{{ getUnit(item) }}</text>
          </view>
          <view class="rule-step__description-item" v-if="item.superiorDepartmentCommissionRatio">
            上级部门佣金比例
            <text>{{ item.superiorDepartmentCommissionRatio }}{{ getUnit(item) }}</text>
          </view>
        </view>
        <view
          v-if="item.stageConfigList && item.stageConfigList.length && item.isStage && item.settleType !== 'gift_reward'"
          class="op-m-t-10"
        >
          <stage-info :stageConfigList="item.stageConfigList" :settleType="item.settleType" />
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import StageInfo from '@/pages-super-broker/components/StageInfo.vue'

export default {
  name: 'RuleSteps',
  components: { StageInfo },
  props: {
    commissionNodeRatioList: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {}
  },
  methods: {
    getUnit(item) {
      if (item.isStage || item.stageConfigList.length) {
        return '%'
      }
      return item.settleType === 'one_price' ? '元' : '%'
    }
  }
}
</script>
<style lang="scss" scoped>
.rule-steps {
  font-size: 28rpx;
  color: #666666;
  .rule-step {
    position: relative;
    display: block;
    .rule-step__header {
      position: absolute;
      left: 0;
      top: 18rpx;
      height: 100%;
      font-size: 0;
      .is-dot {
        margin-left: 0;
        margin-top: -2rpx;
        width: 20rpx;
        height: 20rpx;
        border: 2rpx solid #ffffff;
        margin-left: -2rpx;
        border-radius: 50%;
        background: transparent;
      }
      .rule-step__icon {
        display: inline-block;
        position: relative;
        z-index: 1;
      }
      .rule-step__line {
        position: absolute;
        top: 0;
        left: 50%;
        width: 4rpx;
        height: 100%;
        margin-left: -4rpx;
        margin-top: 0;
        background: #e0efff;
      }
      .rule-step__dot {
        background: #93c6ff;
        position: relative;
        display: block;
        width: 100%;
        height: 100%;
        border-radius: 50%;
      }
    }
  }

  .rule-step__content {
    margin-left: 40rpx;
    margin-top: 0;
    padding-bottom: 20rpx;
    .rule-step__title {
      font-weight: 600;
      font-size: 30rpx;
      color: #333333;
    }
    .rule-step__type {
      background: #c8dfff;
      border-radius: 8rpx;
      padding: 10rpx 16rpx;
      font-size: 24rpx;
      color: #4378ff;
    }
    .rule-step__tips {
      margin-top: 14rpx;
      font-size: 22rpx;
      font-weight: 400;
      color: #666666;
    }
    .rule-step__description-item {
      font-size: 24rpx;
      width: 50%;
      margin-top: 14rpx;

      text {
        font-weight: 600;
        color: #333333;
        margin-left: 10rpx;
      }
    }
  }
}
</style>
